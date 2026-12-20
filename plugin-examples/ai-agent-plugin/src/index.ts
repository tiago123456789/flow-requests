import {
  NodeBase,
  NodeConfig,
  NodeInput,
  NodeReturn,
} from "core-package-mini-n8n";
import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";
import { createAgent } from "langchain";
import {
  AIMessage,
  HumanMessage,
  type BaseMessage,
} from "@langchain/core/messages";
import { MCPAdapter } from "@langchain/mcp-adapters";
import type { Sql } from "npm:postgres";
import { parseMcpServersConfig, toAdapterConfig } from "./mcp-tools";
import {
  HISTORY_LIMIT,
  ensureDocumentsTable,
  ensureSessionsTable,
  insertDocument,
  loadHistory,
  saveMessages,
  searchDocuments,
  type RagDocument,
} from "./db";
import {
  DEFAULT_OPENROUTER_MODEL,
  OPENROUTER_MODELS,
} from "./openrouter-models";

const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
const MAX_TOOL_ROUNDS = 8;
// Each tool round is one model step plus one tool step; +1 for the final answer.
const RECURSION_LIMIT = MAX_TOOL_ROUNDS * 2 + 1;
const DEFAULT_RAG_TOP_K = 3;
const DEFAULT_EMBEDDING_MODEL = "openai/text-embedding-3-small";
const DEFAULT_EMBEDDING_DIMENSIONS = 1536;

const ACTION_AI_AGENT = "aiAgent";
const ACTION_INGEST_RAG = "ingestRag";

const showOnAgent = [{ keyCheck: "action", valueExpected: ACTION_AI_AGENT }];
const showOnIngest = [{ keyCheck: "action", valueExpected: ACTION_INGEST_RAG }];
const yesNoOptions = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

class AiAgentNode extends NodeBase {
  constructor(state: any) {
    super(state);
  }

  getConfig(): NodeConfig {
    return {
      name: "AiAgentNode",
      type: "AiAgentNode",
      description:
        "AI Agent (LangChain + OpenRouter) with MCP tools, Postgres conversation history and pgvector RAG",
      properties: [
        {
          label: "Action",
          name: "action",
          type: "select",
          required: true,
          default: ACTION_AI_AGENT,
          // @ts-ignore
          info: "AI Agent answers a prompt. Ingest data into RAG embeds a text and saves it in the documents table.",
          options: [
            { label: "AI Agent", value: ACTION_AI_AGENT },
            { label: "Ingest data into RAG", value: ACTION_INGEST_RAG },
          ],
        },
        {
          label: "OpenRouter API Token",
          name: "token",
          type: "text",
          required: true,
          default: null,
          // @ts-ignore
          info: "Your OpenRouter API token, used for the language model and for embeddings.",
        },
        {
          label: "LLM Model",
          name: "model",
          type: "select",
          required: true,
          default: DEFAULT_OPENROUTER_MODEL,
          // @ts-ignore
          info: "OpenRouter model that will generate the response. Only models with tool-calling support are listed.",
          options: OPENROUTER_MODELS,
          conditionShow: showOnAgent,
        },
        {
          label: "System Prompt",
          name: "systemPrompt",
          type: "textarea",
          required: true,
          default: null,
          // @ts-ignore
          info: "Instructions that define the assistant's role, behavior, and response constraints.",
          conditionShow: showOnAgent,
        },
        {
          label: "User Prompt",
          name: "userPrompt",
          type: "textarea",
          required: true,
          default: null,
          // @ts-ignore
          info: "User message or question to send to the assistant. Supports Flow Requests expressions.",
          conditionShow: showOnAgent,
        },
        {
          label: "MCP Servers",
          name: "mcpServersJson",
          type: "json-editor",
          required: false,
          default: null,
          // @ts-ignore
          info: 'Optional remote Streamable HTTP MCP servers, e.g. {"mcpServers": {"name": {"url": "https://...", "headers": {}}}}. Their tools are given to the agent.',
          conditionShow: showOnAgent,
        },
        {
          label: "Database URL (Postgres/Supabase)",
          name: "databaseUrl",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "PostgreSQL connection URL. Needed to save or reuse conversation history, for RAG and for ingesting data. Leave blank for stateless agent runs.",
        },
        {
          label: "Session id",
          name: "sessionId",
          type: "text",
          required: false,
          default: null,
          // @ts-ignore
          info: "Identifies the user's conversation. With a Database URL, messages are saved in the sessions_messages table.",
          conditionShow: showOnAgent,
        },
        {
          label: "Reuse the history from user",
          name: "reuseHistory",
          type: "select",
          required: false,
          default: "false",
          // @ts-ignore
          info: `Load the last ${HISTORY_LIMIT} messages of this session from sessions_messages so the agent remembers the previous conversation. Requires Session id and Database URL.`,
          options: yesNoOptions,
          conditionShow: showOnAgent,
        },
        {
          label: "Enable RAG",
          name: "enableRag",
          type: "select",
          required: false,
          default: "false",
          // @ts-ignore
          info: "Search the documents table (pgvector) for the documents closest to the user prompt and give them to the agent as context. Requires Database URL.",
          options: yesNoOptions,
          conditionShow: showOnAgent,
        },
        {
          label: "Documents to retrieve",
          name: "ragTopK",
          type: "number",
          required: false,
          default: DEFAULT_RAG_TOP_K,
          // @ts-ignore
          info: `How many of the closest documents to give the agent. Default ${DEFAULT_RAG_TOP_K}.`,
          conditionShow: [
            ...showOnAgent,
            { keyCheck: "enableRag", valueExpected: "true" },
          ],
        },
        {
          label: "Embedding model",
          name: "embeddingModel",
          type: "text",
          required: false,
          default: DEFAULT_EMBEDDING_MODEL,
          // @ts-ignore
          info: "OpenRouter embedding model used for RAG search and ingestion. Use the same model for both.",
        },
        {
          label: "Embedding dimensions",
          name: "embeddingDimensions",
          type: "number",
          required: false,
          default: DEFAULT_EMBEDDING_DIMENSIONS,
          // @ts-ignore
          info: "Vector size of the embedding model. Sets the documents.embedding column size when the table is created.",
        },
        {
          label: "Text to ingest",
          name: "ingestText",
          type: "textarea",
          required: true,
          default: null,
          // @ts-ignore
          info: "Text to embed and save in the documents table. Supports Flow Requests expressions.",
          conditionShow: showOnIngest,
        },
        {
          label: "Metadata (JSON, optional)",
          name: "ingestMetadata",
          type: "json-editor",
          required: false,
          default: null,
          // @ts-ignore
          info: "Optional JSON object saved with the document, e.g. {\"source\": \"faq\"}.",
          conditionShow: showOnIngest,
        },
      ],
    };
  }

  async execute(node: NodeInput): Promise<NodeReturn> {
    const setting = node.settings ?? {};
    const action = this.resolveOptional(setting.action) ?? ACTION_AI_AGENT;

    if (action === ACTION_INGEST_RAG) return this.ingest(setting);
    if (action !== ACTION_AI_AGENT) {
      throw new Error(`AiAgentNode: Unknown action "${action}".`);
    }
    return this.runAgent(setting);
  }

  private async runAgent(setting: Record<string, any>): Promise<NodeReturn> {
    const token = this.resolveRequired(setting.token, "OpenRouter API token");
    const model = this.resolveRequired(setting.model, "LLM model");
    const systemPrompt = this.resolveRequired(setting.systemPrompt, "system prompt");
    const userPrompt = this.resolveRequired(setting.userPrompt, "user prompt");
    const databaseUrl = this.resolveOptional(setting.databaseUrl);
    const sessionId = this.resolveOptional(setting.sessionId);
    const reuseHistory = isEnabled(setting.reuseHistory);
    const enableRag = isEnabled(setting.enableRag);

    if (sessionId && !databaseUrl) {
      throw new Error(
        "AiAgentNode: Database URL is required when a Session id is provided."
      );
    }
    if (reuseHistory && (!sessionId || !databaseUrl)) {
      throw new Error(
        "AiAgentNode: Session id and Database URL are required to reuse the history from user."
      );
    }
    if (enableRag && !databaseUrl) {
      throw new Error("AiAgentNode: Database URL is required when RAG is enabled.");
    }
    const ragTopK = enableRag
      ? this.resolvePositiveInt(setting.ragTopK, DEFAULT_RAG_TOP_K, "Documents to retrieve")
      : DEFAULT_RAG_TOP_K;
    const embeddingDimensions = this.resolvePositiveInt(
      setting.embeddingDimensions,
      DEFAULT_EMBEDDING_DIMENSIONS,
      "Embedding dimensions"
    );
    const embeddingModel =
      this.resolveOptional(setting.embeddingModel) ?? DEFAULT_EMBEDDING_MODEL;

    let mcpServersConfig;
    try {
      mcpServersConfig = parseMcpServersConfig(this.resolveJsonText(setting.mcpServersJson));
    } catch (error) {
      throw new Error(
        `AiAgentNode: ${error instanceof Error ? error.message : "Invalid MCP configuration."}`
      );
    }

    let sql: Sql | undefined;
    let mcpClient: MCPAdapter | undefined;

    try {
      if (databaseUrl) sql = await connect(databaseUrl);

      let history: BaseMessage[] = [];
      if (sql && sessionId) {
        await ensureSessionsTable(sql);
        if (reuseHistory) {
          const rows = await loadHistory(sql, sessionId, HISTORY_LIMIT);
          history = rows.map((row) =>
            row.sentBy === "user"
              ? new HumanMessage(row.message)
              : new AIMessage(row.message)
          );
        }
      }

      let finalSystemPrompt = systemPrompt;
      if (sql && enableRag) {
        await ensureDocumentsTable(sql, embeddingDimensions);
        const embeddings = createEmbeddings(token, embeddingModel, embeddingDimensions);
        const queryEmbedding = await embeddings.embedQuery(userPrompt);
        const documents = await searchDocuments(sql, queryEmbedding, ragTopK);
        finalSystemPrompt = withRagContext(systemPrompt, documents);
      }

      let tools: any[] = [];
      if (Object.keys(mcpServersConfig).length > 0) {
        mcpClient = new MCPAdapter({
          servers: toAdapterConfig(mcpServersConfig),
          prefixToolNameWithServerName: true,
          throwOnLoadError: true,
        });
        tools = await mcpClient.listTools();
      }

      const agent = createAgent({
        model: new ChatOpenAI({
          model,
          apiKey: token,
          configuration: { baseURL: OPENROUTER_BASE_URL },
        }),
        tools,
        systemPrompt: finalSystemPrompt,
      });

      const result = await agent.invoke(
        { messages: [...history, new HumanMessage(userPrompt)] },
        { recursionLimit: RECURSION_LIMIT }
      );
      const answer = messageText(result.messages[result.messages.length - 1]);

      if (sql && sessionId) {
        await saveMessages(sql, sessionId, [
          { message: userPrompt, sentBy: "user" },
          { message: answer, sentBy: "agent" },
        ]);
      }

      return { ok: true, data: answer };
    } catch (error: unknown) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown AI agent error.",
      };
    } finally {
      await Promise.allSettled([mcpClient?.close(), sql?.end()]);
    }
  }

  private async ingest(setting: Record<string, any>): Promise<NodeReturn> {
    const token = this.resolveRequired(setting.token, "OpenRouter API token");
    const databaseUrl = this.resolveRequired(setting.databaseUrl, "Database URL");
    const text = this.resolveRequired(setting.ingestText, "text to ingest");
    const embeddingModel =
      this.resolveOptional(setting.embeddingModel) ?? DEFAULT_EMBEDDING_MODEL;
    const embeddingDimensions = this.resolvePositiveInt(
      setting.embeddingDimensions,
      DEFAULT_EMBEDDING_DIMENSIONS,
      "Embedding dimensions"
    );

    let metadata: Record<string, unknown> = {};
    const metadataText = this.resolveJsonText(setting.ingestMetadata);
    if (metadataText) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(metadataText);
      } catch {
        throw new Error("AiAgentNode: Metadata must be valid JSON.");
      }
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("AiAgentNode: Metadata must be a JSON object.");
      }
      metadata = parsed as Record<string, unknown>;
    }

    let sql: Sql | undefined;
    try {
      sql = await connect(databaseUrl);
      await ensureDocumentsTable(sql, embeddingDimensions);
      const embeddings = createEmbeddings(token, embeddingModel, embeddingDimensions);
      const embedding = await embeddings.embedQuery(text);
      const id = await insertDocument(sql, text, metadata, embedding);
      return { ok: true, data: { id, dimensions: embedding.length } };
    } catch (error: unknown) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown ingest error.",
      };
    } finally {
      await sql?.end();
    }
  }

  private resolveRequired(value: unknown, label: string): string {
    if (value === undefined || value === null || value === "") {
      throw new Error(`AiAgentNode: You need to provide a ${label}.`);
    }
    const resolved = this.parseExpression(String(value)).trim();
    if (!resolved) throw new Error(`AiAgentNode: You need to provide a ${label}.`);
    return resolved;
  }

  private resolveOptional(value: unknown): string | undefined {
    if (value === undefined || value === null || value === "") return undefined;
    const resolved = this.parseExpression(String(value)).trim();
    return resolved.length > 0 ? resolved : undefined;
  }

  /** JSON fields may arrive as an object (json-editor) or as text. */
  private resolveJsonText(value: unknown): string | undefined {
    if (value === undefined || value === null || value === "") return undefined;
    const text = typeof value === "string" ? value : JSON.stringify(value);
    return this.resolveOptional(text);
  }

  private resolvePositiveInt(value: unknown, fallback: number, label: string): number {
    const resolved = this.resolveOptional(value);
    if (resolved === undefined) return fallback;
    const parsed = Number(resolved);
    if (!Number.isInteger(parsed) || parsed < 1) {
      throw new Error(`AiAgentNode: ${label} must be a positive integer.`);
    }
    return parsed;
  }
}

function isEnabled(value: unknown): boolean {
  return value === true || String(value ?? "").trim().toLowerCase() === "true";
}

async function connect(databaseUrl: string): Promise<Sql> {
  // Lazy remote import so the browser bundle (used only for getConfig())
  // never resolves the Deno-only driver. Same pattern as pg-plugin.
  const { default: postgres } = await import(
    /* webpackIgnore: true */ "npm:postgres"
  );
  // prepare: false keeps it compatible with Supabase's transaction pooler.
  // onnotice: silence "already exists, skipping" from CREATE ... IF NOT EXISTS.
  return postgres(databaseUrl, { prepare: false, onnotice: () => { } });
}

function createEmbeddings(token: string, model: string, dimensions: number) {
  return new OpenAIEmbeddings({
    model,
    apiKey: token,
    dimensions,
    configuration: { baseURL: OPENROUTER_BASE_URL },
  });
}

function withRagContext(systemPrompt: string, documents: RagDocument[]): string {
  if (documents.length === 0) return systemPrompt;
  const context = documents
    .map((doc, index) => `[${index + 1}] ${doc.content}`)
    .join("\n\n");
  return `${systemPrompt}

Relevant context (retrieved from the knowledge base; use it when it helps answer the user's question):
${context}`;
}

function messageText(message: BaseMessage | undefined): string {
  if (!message) return "";
  const content = message.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part: any) =>
        typeof part === "string" ? part : part?.type === "text" ? part.text ?? "" : ""
      )
      .join("");
  }
  return String(content ?? "");
}

export default AiAgentNode;
