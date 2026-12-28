import { beforeEach, describe, expect, it } from "@jest/globals";
import McpClientPlugin from "../src/index";

let requests: any[] = [];
let answers: Record<string, (params: any) => any> = {};
let stream = false;

const run = (settings: any) =>
  new McpClientPlugin({ steps: {}, envData: {}, request: {} })
    .execute({ settings: { serverUrl: "https://mcp.test/mcp", bearerToken: "secret-token", ...settings } } as any);

describe("McpClientPlugin", () => {
  beforeEach(() => {
    requests = [];
    stream = false;
    answers = { initialize: () => ({ result: { protocolVersion: "2025-06-18" } }) };
    globalThis.fetch = (async (_url: string, init: any) => {
      const message = init.body ? JSON.parse(init.body) : undefined;
      requests.push({ method: init.method, headers: init.headers, message });
      if (!message || message.id === undefined) return new Response(null, { status: 202 });
      const answer = answers[message.method];
      if (!answer) return new Response("bad token secret-token", { status: 401 });
      const body = JSON.stringify({ jsonrpc: "2.0", id: message.id, ...answer(message.params) });
      const headers = { "mcp-session-id": "s1", "content-type": stream ? "text/event-stream" : "application/json" };
      return new Response(stream ? `: ping\r\n\r\ndata: {"jsonrpc":"2.0","method":"notifications/progress"}\r\n\r\nevent: message\r\ndata: ${body}\r\n\r\n` : body, { headers });
    }) as any;
  });

  it("opens a session, calls the tool and closes the session", async () => {
    answers["tools/call"] = (params) => ({ result: { content: [{ type: "text", text: params.arguments.q }] } });
    const result = await run({ action: "callTool", toolName: "search", toolArguments: '{"q":"hi"}' });
    expect(result).toEqual({ ok: true, data: { content: [{ type: "text", text: "hi" }] } });
    expect(requests.map(({ method, message }) => message?.method ?? method)).toEqual(["initialize", "notifications/initialized", "tools/call", "DELETE"]);
    expect(requests[2].headers).toMatchObject({ Authorization: "Bearer secret-token", "Mcp-Session-Id": "s1", "MCP-Protocol-Version": "2025-06-18" });
  });

  it("reads answers from an event stream", async () => {
    stream = true;
    answers["resources/read"] = ({ uri }) => ({ result: { contents: [{ uri }] } });
    expect(await run({ action: "readResource", resourceUri: "file://a" })).toEqual({ ok: true, data: { contents: [{ uri: "file://a" }] } });
  });

  it("returns every page of a list", async () => {
    answers["tools/list"] = ({ cursor }) => ({ result: cursor ? { tools: [{ name: "b" }] } : { tools: [{ name: "a" }], nextCursor: "2" } });
    expect(await run({ action: "listTools" })).toEqual({ ok: true, data: [{ name: "a" }, { name: "b" }] });
  });

  it.each([["listResources", "resources/list", "resources"], ["listResourceTemplates", "resources/templates/list", "resourceTemplates"], ["listPrompts", "prompts/list", "prompts"]])(
    "%s calls %s", async (action, method, key) => {
      answers[method] = () => ({ result: { [key]: [1] } });
      expect(await run({ action })).toEqual({ ok: true, data: [1] });
    });

  it("gets a prompt", async () => {
    answers["prompts/get"] = (params) => ({ result: params });
    expect(await run({ action: "getPrompt", promptName: "p" })).toEqual({ ok: true, data: { name: "p", arguments: {} } });
  });

  it("reports tool errors, protocol errors and HTTP errors without the token", async () => {
    answers["tools/call"] = () => ({ result: { isError: true, content: [{ type: "text", text: "no secret-token" }] } });
    expect(await run({ action: "callTool", toolName: "x" })).toMatchObject({ ok: false, error: "no ***" });
    answers["tools/call"] = () => ({ error: { code: -32602, message: "Unknown tool" } });
    expect(await run({ action: "callTool", toolName: "x" })).toEqual({ ok: false, error: "Unknown tool" });
    answers = {};
    const denied: any = await run({ action: "listTools" });
    expect(denied.error).toContain("401");
    expect(denied.error).not.toContain("secret-token");
  });
});
