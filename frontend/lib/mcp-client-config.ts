import { normalizeBaseUrl } from "@/hooks/useRemoteConfig";

export interface McpClientConfig {
  id: string;
  label: string;
  /** Shell command that installs the server; paste in a terminal and run. */
  command: string;
  /** Equivalent manual configuration. */
  config: string;
  configLanguage: "JSON" | "TOML";
  configPath: string;
}

/** Letters, numbers and hyphens are the only characters every client accepts. */
export function toMcpServerName(groupName: string): string {
  const slug = groupName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 32)
    .replace(/^-+|-+$/g, "");
  return slug ? `flow-requests-${slug}` : "flow-requests";
}

function shellQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

function toJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function buildMcpClientConfigs(
  baseUrl: string,
  groupName: string,
  token: string
): McpClientConfig[] {
  const name = toMcpServerName(groupName);
  const url = `${normalizeBaseUrl(baseUrl)}/mcp`;
  const headers = { "api-key": token };
  const quotedUrl = shellQuote(url);
  const quotedHeader = shellQuote(`api-key: ${token}`);
  // JSON strings are valid TOML basic strings.
  const codexConfigLines = [
    `[mcp_servers.${name}]`,
    `url = ${JSON.stringify(url)}`,
    `http_headers = { "api-key" = ${JSON.stringify(token)} }`,
  ];

  return [
    {
      id: "claude-code",
      label: "Claude Code",
      command: `claude mcp add --transport http --scope user ${name} ${quotedUrl} --header ${quotedHeader}`,
      config: toJson({ mcpServers: { [name]: { type: "http", url, headers } } }),
      configLanguage: "JSON",
      configPath: ".mcp.json (project) or ~/.claude.json (user)",
    },
    {
      id: "opencode",
      label: "OpenCode",
      command: `opencode mcp add ${name} --url ${quotedUrl} --header ${shellQuote(`api-key=${token}`)}`,
      config: toJson({
        $schema: "https://opencode.ai/config.json",
        mcp: { [name]: { type: "remote", url, headers } },
      }),
      configLanguage: "JSON",
      configPath: "opencode.json (project) or ~/.config/opencode/opencode.json",
    },
    {
      id: "codex",
      label: "Codex",
      // `codex mcp add` has no header option, so append to the config file instead.
      // Removing first avoids a duplicate table, which would make the file invalid.
      command: `codex mcp remove ${name}; mkdir -p ~/.codex && printf '%s\\n' '' ${codexConfigLines.map(shellQuote).join(" ")} >> ~/.codex/config.toml`,
      config: codexConfigLines.join("\n"),
      configLanguage: "TOML",
      configPath: "~/.codex/config.toml",
    },
    {
      id: "gemini-cli",
      label: "Gemini CLI",
      command: `gemini mcp add --transport http --scope user --header ${quotedHeader} ${name} ${quotedUrl}`,
      config: toJson({ mcpServers: { [name]: { httpUrl: url, headers } } }),
      configLanguage: "JSON",
      configPath: "~/.gemini/settings.json",
    },
  ];
}
