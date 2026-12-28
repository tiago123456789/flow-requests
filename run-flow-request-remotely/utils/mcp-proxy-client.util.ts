import { Client } from "npm:@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "npm:@modelcontextprotocol/sdk/client/stdio.js";
import { StreamableHTTPClientTransport } from "npm:@modelcontextprotocol/sdk/client/streamableHttp.js";
import { getDb } from "../db/knex.ts";

// ---------------------------------------------------------------------------
// Config types
// ---------------------------------------------------------------------------

export type HttpProxyConfig = {
  type: "http";
  url: string;
  headers?: Record<string, string>;
};

export type StdioProxyConfig = {
  type: "stdio";
  command: string;
  args?: string[];
  env?: Record<string, string>;
};

export type McpProxyConfig = HttpProxyConfig | StdioProxyConfig;

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export function validateMcpProxyConfig(config: unknown): string | null {
  if (typeof config !== "object" || config === null) {
    return "config must be an object";
  }
  const c = config as Record<string, unknown>;
  if (c.type !== "http" && c.type !== "stdio") {
    return 'config.type must be "http" or "stdio"';
  }
  if (c.type === "http") {
    if (typeof c.url !== "string" || !c.url.trim()) {
      return "config.url is required for HTTP transport";
    }
    if (c.headers !== undefined) {
      if (typeof c.headers !== "object" || Array.isArray(c.headers)) {
        return "config.headers must be an object";
      }
    }
  }
  if (c.type === "stdio") {
    if (typeof c.command !== "string" || !c.command.trim()) {
      return "config.command is required for stdio transport";
    }
    if (c.args !== undefined) {
      if (!Array.isArray(c.args)) {
        return "config.args must be an array of strings";
      }
    }
    if (c.env !== undefined) {
      if (typeof c.env !== "object" || Array.isArray(c.env)) {
        return "config.env must be an object";
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Connect / disconnect
// ---------------------------------------------------------------------------

export async function connectMcpClient(
  config: McpProxyConfig,
): Promise<Client> {
  const client = new Client({ name: "flow-requests-proxy", version: "1.0.0" });

  if (config.type === "http") {
    const transport = new StreamableHTTPClientTransport(
      new URL(config.url),
      config.headers
        ? { requestInit: { headers: config.headers } }
        : undefined,
    );
    await client.connect(transport);
  } else {
    const transport = new StdioClientTransport({
      command: config.command,
      args: config.args,
      env: config.env,
    });
    await client.connect(transport);
  }

  return client;
}

export async function disconnectMcpClient(client: Client): Promise<void> {
  try {
    await client.close();
  } catch {
    // Best-effort — ignore close errors.
  }
}

// ---------------------------------------------------------------------------
// Schema mapping helpers
// ---------------------------------------------------------------------------

/**
 * Maps a JSON Schema type string to the internal mcp_flows schema type
 * understood by buildZodRawShape.
 */
function jsonSchemaTypeToZodType(jsonType: unknown): string {
  if (typeof jsonType !== "string") return "any";
  switch (jsonType.toLowerCase()) {
    case "string":  return "string";
    case "number":  return "number";
    case "integer": return "integer";
    case "boolean": return "boolean";
    case "array":   return "array";
    case "object":  return "object";
    default:        return "any";
  }
}

type SchemaEntry = {
  name: string;
  type: string;
  description: string;
  isRequired: boolean;
};

function inputSchemaToSchemaEntries(inputSchema: unknown): SchemaEntry[] {
  if (typeof inputSchema !== "object" || inputSchema === null) return [];
  const schema = inputSchema as Record<string, unknown>;
  const properties = schema.properties as Record<string, unknown> | undefined;
  if (!properties) return [];

  const required: string[] = Array.isArray(schema.required)
    ? (schema.required as string[])
    : [];

  const entries: SchemaEntry[] = [];
  for (const [key, def] of Object.entries(properties)) {
    // Skip keys that don't match MCP tool name constraints.
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(key)) continue;

    const propDef = def as Record<string, unknown>;
    entries.push({
      name: key,
      type: jsonSchemaTypeToZodType(propDef.type),
      description: typeof propDef.description === "string"
        ? propDef.description
        : key,
      isRequired: required.includes(key),
    });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// importTools — connect, list tools, upsert into mcp_flows, disconnect
// ---------------------------------------------------------------------------

export type ImportToolsResult = {
  imported: number;
  tools: string[];
};

export async function importToolsFromServer(
  config: McpProxyConfig,
  serverName: string,
): Promise<ImportToolsResult> {
  const client = await connectMcpClient(config);
  let toolList: Awaited<ReturnType<typeof client.listTools>>;
  try {
    toolList = await client.listTools();
  } finally {
    await disconnectMcpClient(client);
  }

  const db = getDb();
  const importedNames: string[] = [];

  for (const tool of toolList.tools) {
    const name = tool.name;
    // Skip names that violate the mcp_flows name constraint.
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(name)) {
      console.warn(`[MCP-PROXY] Skipping tool "${name}": invalid name format`);
      continue;
    }

    const description = tool.description ?? name;
    const schemaEntries = inputSchemaToSchemaEntries(tool.inputSchema);
    const proxyConfig: McpProxyConfig & { tool_name: string } = {
      ...config,
      tool_name: name,
    };

    const existing = await db("mcp_flows").where("name", name).first();
    if (existing) {
      await db("mcp_flows").where("name", name).update({
        description,
        schema: JSON.stringify(schemaEntries),
        config: JSON.stringify(proxyConfig),
        server_name: serverName,
        flow_request_id: null,
        updated_at: db.fn.now(),
      });
    } else {
      await db("mcp_flows").insert({
        name,
        description,
        schema: JSON.stringify(schemaEntries),
        config: JSON.stringify(proxyConfig),
        server_name: serverName,
        flow_request_id: null,
      });
    }

    importedNames.push(name);
  }

  return { imported: importedNames.length, tools: importedNames };
}
