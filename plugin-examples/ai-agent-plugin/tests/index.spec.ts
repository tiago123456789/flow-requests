const mockInvoke = jest.fn();
const mockEmbedQuery = jest.fn();
const mockListTools = jest.fn();
const mockAdapterClose = jest.fn();
const mockSqlEnd = jest.fn();
const mockUnsafe = jest.fn();
let mockHistoryRows: Array<{ message: string; sent_by: string }> = [];
let mockDocumentRows: Array<Record<string, unknown>> = [];

jest.mock("core-package-mini-n8n", () => ({
  NodeBase: class {
    parseExpression(value: string) {
      return value;
    }
  },
}));

jest.mock("@langchain/openai", () => ({
  ChatOpenAI: jest.fn().mockImplementation((config) => ({ config })),
  OpenAIEmbeddings: jest
    .fn()
    .mockImplementation(() => ({ embedQuery: mockEmbedQuery })),
}));

jest.mock("langchain", () => ({
  createAgent: jest.fn().mockImplementation(() => ({ invoke: mockInvoke })),
}));

jest.mock("@langchain/mcp-adapters", () => ({
  MCPAdapter: jest.fn().mockImplementation(() => ({
    listTools: mockListTools,
    close: mockAdapterClose,
  })),
}));

jest.mock(
  "npm:postgres",
  () => ({
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      unsafe: mockUnsafe,
      end: mockSqlEnd,
    })),
  }),
  { virtual: true }
);

import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";
import { createAgent } from "langchain";
import { MCPAdapter } from "@langchain/mcp-adapters";
import postgres from "npm:postgres";
import AiAgentNode from "../src/index";
import { parseMcpServersConfig, toAdapterConfig } from "../src/mcp-tools";

const queries = () => mockUnsafe.mock.calls.map((call) => String(call[0]));
const findQuery = (pattern: RegExp) =>
  mockUnsafe.mock.calls.find((call) => pattern.test(String(call[0])));
const filterQueries = (pattern: RegExp) =>
  mockUnsafe.mock.calls.filter((call) => pattern.test(String(call[0])));

describe("AiAgentNode", () => {
  const baseSettings = {
    token: "openrouter-token",
    model: "test-model",
    systemPrompt: "Be helpful.",
    userPrompt: "Hello",
  };
  const dbUrl = "postgresql://user:pass@localhost:5432/db";

  beforeEach(() => {
    jest.clearAllMocks();
    mockHistoryRows = [];
    mockDocumentRows = [];
    mockInvoke.mockResolvedValue({
      messages: [new HumanMessage("Hello"), new AIMessage("Hi there!")],
    });
    mockEmbedQuery.mockResolvedValue([0.1, 0.2, 0.3]);
    mockListTools.mockResolvedValue([{ name: "work__lookup" }]);
    mockAdapterClose.mockResolvedValue(undefined);
    mockSqlEnd.mockResolvedValue(undefined);
    mockUnsafe.mockImplementation(async (query: string) => {
      if (/FROM sessions_messages/.test(query)) return mockHistoryRows;
      if (/FROM documents/.test(query)) return mockDocumentRows;
      if (/INSERT INTO documents/.test(query)) return [{ id: 7 }];
      return [];
    });
  });

  describe("getConfig", () => {
    it("exposes the model as a select of OpenRouter models and MCP servers as a JSON editor", () => {
      const config = new AiAgentNode({}).getConfig();
      const byName = Object.fromEntries(config.properties.map((p) => [p.name, p]));

      expect(byName.model?.type).toBe("select");
      expect(byName.model?.default).toBe(
        "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free"
      );
      expect(byName.model?.options).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            value: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
          }),
        ])
      );
      expect(byName.mcpServersJson?.type).toBe("json-editor");
      expect(byName.systemPrompt?.type).toBe("textarea");
      expect(byName.userPrompt?.type).toBe("textarea");
      expect(byName.ragTopK?.default).toBe(3);
      expect(byName.ragTopK?.conditionShow).toEqual(
        expect.arrayContaining([{ keyCheck: "enableRag", valueExpected: "true" }])
      );
      expect(byName.ingestText?.conditionShow).toEqual([
        { keyCheck: "action", valueExpected: "ingestRag" },
      ]);
      expect(byName.redisUrl).toBeUndefined();
    });
  });

  describe("AI Agent action", () => {
    it("runs statelessly through OpenRouter without touching Postgres", async () => {
      const result = await new AiAgentNode({}).execute({ settings: baseSettings });

      expect(result).toEqual({ ok: true, data: "Hi there!" });
      expect(postgres).not.toHaveBeenCalled();
      expect(MCPAdapter).not.toHaveBeenCalled();
      expect(ChatOpenAI).toHaveBeenCalledWith({
        model: "test-model",
        apiKey: "openrouter-token",
        configuration: { baseURL: "https://openrouter.ai/api/v1" },
      });
      expect(createAgent).toHaveBeenCalledWith(
        expect.objectContaining({ tools: [], systemPrompt: "Be helpful." })
      );
      const [input, options] = mockInvoke.mock.calls[0];
      expect(input.messages).toHaveLength(1);
      expect(input.messages[0]).toBeInstanceOf(HumanMessage);
      expect(input.messages[0].content).toBe("Hello");
      expect(options).toEqual({ recursionLimit: 17 });
    });

    it("loads MCP tools through the LangChain MCP adapter and always closes it", async () => {
      const mcpServersJson = {
        mcpServers: {
          work: { url: "https://example.com/mcp", headers: { "api-key": "secret" } },
        },
      };

      await new AiAgentNode({}).execute({
        settings: { ...baseSettings, mcpServersJson },
      });

      expect(MCPAdapter).toHaveBeenCalledWith({
        servers: {
          work: {
            transport: "http",
            url: "https://example.com/mcp",
            headers: { "api-key": "secret" },
          },
        },
        prefixToolNameWithServerName: true,
        throwOnLoadError: true,
      });
      expect(createAgent).toHaveBeenCalledWith(
        expect.objectContaining({ tools: [{ name: "work__lookup" }] })
      );
      expect(mockAdapterClose).toHaveBeenCalledTimes(1);

      mockInvoke.mockRejectedValueOnce(new Error("model failed"));
      const failed = await new AiAgentNode({}).execute({
        settings: { ...baseSettings, mcpServersJson: JSON.stringify(mcpServersJson) },
      });
      expect(failed).toEqual({ ok: false, error: "model failed" });
      expect(mockAdapterClose).toHaveBeenCalledTimes(2);
    });

    it("reuses the last 20 session messages oldest first and saves the new turn", async () => {
      // Rows come back newest first (ORDER BY created_at DESC).
      mockHistoryRows = [
        { message: "Your name is Ana.", sent_by: "agent" },
        { message: "My name is Ana", sent_by: "user" },
      ];

      const result = await new AiAgentNode({}).execute({
        settings: {
          ...baseSettings,
          databaseUrl: dbUrl,
          sessionId: "session-1",
          reuseHistory: "true",
        },
      });

      expect(result).toEqual({ ok: true, data: "Hi there!" });
      expect(postgres).toHaveBeenCalledWith(dbUrl, { prepare: false, onnotice: expect.any(Function) });
      expect(queries().some((q) => /CREATE TABLE IF NOT EXISTS sessions_messages/.test(q))).toBe(true);

      const select = findQuery(/FROM sessions_messages/);
      expect(select?.[0]).toMatch(/ORDER BY created_at DESC/);
      expect(select?.[1]).toEqual(["session-1", 20]);

      const messages = mockInvoke.mock.calls[0][0].messages;
      expect(messages.map((m: any) => [m.constructor.name, m.content])).toEqual([
        ["HumanMessage", "My name is Ana"],
        ["AIMessage", "Your name is Ana."],
        ["HumanMessage", "Hello"],
      ]);

      const inserts = filterQueries(/INSERT INTO sessions_messages/);
      expect(inserts.map((call) => call[1])).toEqual([
        ["session-1", "Hello", "user"],
        ["session-1", "Hi there!", "agent"],
      ]);
      expect(mockSqlEnd).toHaveBeenCalledTimes(1);
    });

    it("saves messages without loading history when reuse is off", async () => {
      await new AiAgentNode({}).execute({
        settings: { ...baseSettings, databaseUrl: dbUrl, sessionId: "session-1" },
      });

      expect(findQuery(/FROM sessions_messages/)).toBeUndefined();
      expect(filterQueries(/INSERT INTO sessions_messages/)).toHaveLength(2);
      expect(mockInvoke.mock.calls[0][0].messages).toHaveLength(1);
    });

    it("requires a session id and database URL to reuse history", async () => {
      await expect(
        new AiAgentNode({}).execute({
          settings: { ...baseSettings, databaseUrl: dbUrl, reuseHistory: "true" },
        })
      ).rejects.toThrow("Session id and Database URL are required");
      await expect(
        new AiAgentNode({}).execute({
          settings: { ...baseSettings, sessionId: "s" },
        })
      ).rejects.toThrow("Database URL is required when a Session id");
    });

    it("adds the 3 closest documents to the system prompt by default when RAG is enabled", async () => {
      mockDocumentRows = [
        { id: 1, content: "Refunds take 5 days.", metadata: {}, distance: 0.1 },
        { id: 2, content: "Support is open 9-18.", metadata: {}, distance: 0.2 },
      ];

      await new AiAgentNode({}).execute({
        settings: { ...baseSettings, databaseUrl: dbUrl, enableRag: "true" },
      });

      expect(queries()).toEqual(
        expect.arrayContaining([
          "CREATE EXTENSION IF NOT EXISTS vector",
          expect.stringMatching(/CREATE TABLE IF NOT EXISTS documents[\s\S]*vector\(1536\)/),
        ])
      );
      expect(OpenAIEmbeddings).toHaveBeenCalledWith({
        model: "openai/text-embedding-3-small",
        apiKey: "openrouter-token",
        dimensions: 1536,
        configuration: { baseURL: "https://openrouter.ai/api/v1" },
      });
      expect(mockEmbedQuery).toHaveBeenCalledWith("Hello");
      const search = findQuery(/FROM documents/);
      expect(search?.[0]).toMatch(/ORDER BY embedding <=> \$1::vector/);
      expect(search?.[1]).toEqual(["[0.1,0.2,0.3]", 3]);

      const { systemPrompt } = (createAgent as jest.Mock).mock.calls[0][0];
      expect(systemPrompt).toContain("Be helpful.");
      expect(systemPrompt).toContain("[1] Refunds take 5 days.");
      expect(systemPrompt).toContain("[2] Support is open 9-18.");
    });

    it("uses the configured number of documents", async () => {
      await new AiAgentNode({}).execute({
        settings: { ...baseSettings, databaseUrl: dbUrl, enableRag: "true", ragTopK: 5 },
      });

      expect(findQuery(/FROM documents/)?.[1]).toEqual(["[0.1,0.2,0.3]", 5]);
      expect((createAgent as jest.Mock).mock.calls[0][0].systemPrompt).toBe("Be helpful.");
    });

    it("validates the RAG settings", async () => {
      await expect(
        new AiAgentNode({}).execute({ settings: { ...baseSettings, enableRag: "true" } })
      ).rejects.toThrow("Database URL is required when RAG is enabled");
      await expect(
        new AiAgentNode({}).execute({
          settings: { ...baseSettings, databaseUrl: dbUrl, enableRag: "true", ragTopK: "0" },
        })
      ).rejects.toThrow("Documents to retrieve must be a positive integer");
    });
  });

  describe("Ingest data into RAG action", () => {
    it("embeds the text and saves it in the documents table", async () => {
      const result = await new AiAgentNode({}).execute({
        settings: {
          action: "ingestRag",
          token: "openrouter-token",
          databaseUrl: dbUrl,
          ingestText: "Refunds take 5 days.",
          ingestMetadata: { source: "faq" },
          embeddingDimensions: "3",
        },
      });

      expect(result).toEqual({ ok: true, data: { id: 7, dimensions: 3 } });
      expect(queries()).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/CREATE TABLE IF NOT EXISTS documents[\s\S]*vector\(3\)/),
        ])
      );
      expect(mockEmbedQuery).toHaveBeenCalledWith("Refunds take 5 days.");
      expect(findQuery(/INSERT INTO documents/)?.[1]).toEqual([
        "Refunds take 5 days.",
        '{"source":"faq"}',
        "[0.1,0.2,0.3]",
      ]);
      expect(createAgent).not.toHaveBeenCalled();
      expect(mockSqlEnd).toHaveBeenCalledTimes(1);
    });

    it("requires a database URL and text, and a JSON object as metadata", async () => {
      const node = new AiAgentNode({});
      await expect(
        node.execute({ settings: { action: "ingestRag", token: "t", ingestText: "x" } })
      ).rejects.toThrow("Database URL");
      await expect(
        node.execute({ settings: { action: "ingestRag", token: "t", databaseUrl: dbUrl } })
      ).rejects.toThrow("text to ingest");
      await expect(
        node.execute({
          settings: {
            action: "ingestRag",
            token: "t",
            databaseUrl: dbUrl,
            ingestText: "x",
            ingestMetadata: "[1, 2]",
          },
        })
      ).rejects.toThrow("Metadata must be a JSON object");
    });
  });

  describe("MCP config", () => {
    it("validates remote server JSON and supports optional request headers", () => {
      const parsed = parseMcpServersConfig(
        JSON.stringify({
          mcpServers: {
            work: {
              url: "https://example.com/mcp",
              headers: { "api-key": "secret" },
            },
          },
        })
      );
      expect(parsed).toEqual({
        work: {
          url: "https://example.com/mcp",
          headers: { "api-key": "secret" },
        },
      });
      expect(toAdapterConfig(parsed)).toEqual({
        work: {
          transport: "http",
          url: "https://example.com/mcp",
          headers: { "api-key": "secret" },
        },
      });
      expect(() => parseMcpServersConfig("{bad json")).toThrow("invalid JSON");
      expect(() =>
        parseMcpServersConfig('{"mcpServers":{"local":{"url":"stdio://x"}}}')
      ).toThrow("must use HTTP or HTTPS");
    });
  });
});
