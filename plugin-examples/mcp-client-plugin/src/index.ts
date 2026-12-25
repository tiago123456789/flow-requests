import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

const PROTOCOL_VERSION = "2025-06-18";
const MAX_PAGES = 50;

class McpClientPlugin extends ActionPlugin {
  protected readonly definition = definition;

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const session = new McpSession(v.serverUrl, {
      ...(v.headers ?? {}),
      ...(v.bearerToken ? { Authorization: `Bearer ${v.bearerToken}` } : {}),
    }, v.timeout);
    try {
      await session.open();
      switch (action) {
        case "listTools":
          return { ok: true, data: await session.list("tools/list", "tools") };
        case "listResources":
          return { ok: true, data: await session.list("resources/list", "resources") };
        case "listResourceTemplates":
          return { ok: true, data: await session.list("resources/templates/list", "resourceTemplates") };
        case "listPrompts":
          return { ok: true, data: await session.list("prompts/list", "prompts") };
        case "readResource":
          return { ok: true, data: await session.request("resources/read", { uri: v.resourceUri }) };
        case "getPrompt":
          return { ok: true, data: await session.request("prompts/get", { name: v.promptName, arguments: v.promptArguments }) };
      }
      const result = await session.request("tools/call", { name: v.toolName, arguments: v.toolArguments });
      if (result?.isError) {
        const text = (result.content ?? []).map((part: any) => part.text).filter(Boolean).join("\n");
        return { ok: false, error: this.redact(text || "The tool reported an error.", v), data: result };
      }
      return { ok: true, data: result };
    } finally {
      await session.close();
    }
  }
}

/** One MCP session over the Streamable HTTP transport. */
class McpSession {
  private sessionId: string | undefined;
  private protocol: string | undefined;
  private nextId = 1;

  constructor(
    private readonly url: string,
    private readonly headers: Record<string, string>,
    private readonly timeout: number
  ) {}

  async open() {
    const result = await this.request("initialize", {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: {},
      clientInfo: { name: "flow-requests", version: "1.0.0" },
    });
    this.protocol = result?.protocolVersion;
    await this.send({ jsonrpc: "2.0", method: "notifications/initialized" });
  }

  async close() {
    if (!this.sessionId) return;
    await fetch(this.url, { method: "DELETE", headers: this.allHeaders(), signal: AbortSignal.timeout(5000) }).catch(() => {});
  }

  async list(method: string, key: string): Promise<unknown[]> {
    const items: unknown[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PAGES; page++) {
      const result = await this.request(method, cursor ? { cursor } : {});
      items.push(...(result?.[key] ?? []));
      cursor = result?.nextCursor;
      if (!cursor) break;
    }
    return items;
  }

  async request(method: string, params: object): Promise<any> {
    const id = this.nextId++;
    const message = await this.send({ jsonrpc: "2.0", id, method, params }, id);
    if (!message) throw new Error(`The MCP server did not answer "${method}".`);
    if (message.error) throw new Error(message.error.message ?? "The MCP server returned an error.");
    return message.result;
  }

  private allHeaders(): Record<string, string> {
    return {
      ...this.headers,
      ...(this.sessionId ? { "Mcp-Session-Id": this.sessionId } : {}),
      ...(this.protocol ? { "MCP-Protocol-Version": this.protocol } : {}),
    };
  }

  private async send(message: object, id?: number): Promise<any> {
    const response = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...this.allHeaders() },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(this.timeout),
    });
    this.sessionId = response.headers.get("mcp-session-id") ?? this.sessionId;
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`The MCP server answered with status ${response.status}${text ? `: ${text.slice(0, 300)}` : ""}`);
    }
    if (id === undefined) {
      await response.body?.cancel();
      return undefined;
    }
    if (!response.headers.get("content-type")?.includes("text/event-stream")) {
      const body = JSON.parse(await response.text());
      return Array.isArray(body) ? body.find((entry) => entry.id === id) : body;
    }
    return readEvent(response.body!, id);
  }
}

/** Reads server-sent events until the answer to `id` arrives, then stops, since the stream may stay open. */
async function readEvent(stream: ReadableStream<Uint8Array>, id: number): Promise<any> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer = (buffer + (done ? "\n\n" : decoder.decode(value, { stream: true }))).replace(/\r\n/g, "\n");
      const events = buffer.split("\n\n");
      buffer = events.pop()!;
      for (const event of events) {
        const data = event.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trimStart()).join("\n");
        if (!data) continue;
        const message = JSON.parse(data);
        if (message.id === id && !message.method) return message;
      }
      if (done) return undefined;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export default McpClientPlugin;
