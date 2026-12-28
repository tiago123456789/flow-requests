export type McpServerConfig = {
  url: string;
  headers?: Record<string, string>;
};

export type McpServersConfig = Record<string, McpServerConfig>;

export function parseMcpServersConfig(value: unknown): McpServersConfig {
  if (value === undefined || value === null || value === "") return {};
  if (typeof value !== "string") {
    throw new Error("MCP servers configuration must be valid JSON text.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error("MCP servers configuration contains invalid JSON.");
  }

  if (!isRecord(parsed) || !isRecord(parsed.mcpServers)) {
    throw new Error(
      'MCP servers configuration must contain an "mcpServers" object.'
    );
  }

  const result: McpServersConfig = {};
  for (const [serverName, rawConfig] of Object.entries(parsed.mcpServers)) {
    if (!serverName.trim() || !isRecord(rawConfig)) {
      throw new Error("Each MCP server must have a name and an object config.");
    }

    if (typeof rawConfig.url !== "string" || !rawConfig.url.trim()) {
      throw new Error(`MCP server "${serverName}" must have a URL.`);
    }

    let url: URL;
    try {
      url = new URL(rawConfig.url);
    } catch {
      throw new Error(`MCP server "${serverName}" has an invalid URL.`);
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error(
        `MCP server "${serverName}" URL must use HTTP or HTTPS.`
      );
    }

    let headers: Record<string, string> | undefined;
    if (rawConfig.headers !== undefined) {
      if (!isRecord(rawConfig.headers)) {
        throw new Error(
          `MCP server "${serverName}" headers must be a JSON object.`
        );
      }
      headers = {};
      for (const [headerName, headerValue] of Object.entries(rawConfig.headers)) {
        if (typeof headerValue !== "string") {
          throw new Error(
            `MCP server "${serverName}" header "${headerName}" must be a string.`
          );
        }
        headers[headerName] = headerValue;
      }
    }

    result[serverName] = { url: url.toString(), ...(headers ? { headers } : {}) };
  }

  return result;
}

export type McpAdapterServerConfig = {
  transport: "http";
  url: string;
  headers?: Record<string, string>;
};

/**
 * Maps the node's MCP config to the shape expected by
 * MCPAdapter from @langchain/mcp-adapters (Streamable HTTP).
 */
export function toAdapterConfig(
  config: McpServersConfig
): Record<string, McpAdapterServerConfig> {
  const result: Record<string, McpAdapterServerConfig> = {};
  for (const [name, server] of Object.entries(config)) {
    result[name] = {
      transport: "http",
      url: server.url,
      ...(server.headers ? { headers: server.headers } : {}),
    };
  }
  return result;
}

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
