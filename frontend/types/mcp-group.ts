export type McpToolType = "built-in" | "dynamic";

export interface AvailableMcpTool {
  name: string;
  type: McpToolType;
  server_name?: string | null;
}

export interface McpGroup {
  id: string;
  name: string;
  tools: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateMcpGroupResponse {
  group: McpGroup;
  token: string;
}

export interface ResetMcpGroupTokenResponse {
  token: string;
}

export interface DuplicateMcpGroupResponse extends CreateMcpGroupResponse {
  source_group_id: string;
  skipped_tools: string[];
}

interface PageInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface McpGroupsPage extends PageInfo {
  groups: McpGroup[];
}

export interface AvailableMcpToolsPage extends PageInfo {
  tools: AvailableMcpTool[];
}
