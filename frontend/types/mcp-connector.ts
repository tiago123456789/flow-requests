export interface McpConnector {
  id: string;
  name: string;
  description: string;
  link: string | null;
  protocol: "http" | "stdio";
  /** Server endpoint for `http`. For `stdio` it is only the project link. */
  url: string | null;
  headers: Record<string, string>;
  envs: Record<string, string>;
  command: string | null;
  args: string[];
}

export interface McpConnectorsPage {
  connectors: McpConnector[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
