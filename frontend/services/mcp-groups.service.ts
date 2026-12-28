import { normalizeBaseUrl } from "@/hooks/useRemoteConfig";
import type {
  AvailableMcpToolsPage,
  CreateMcpGroupResponse,
  DuplicateMcpGroupResponse,
  McpGroup,
  McpGroupsPage,
  ResetMcpGroupTokenResponse,
} from "@/types/mcp-group";

export class McpGroupsApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "McpGroupsApiError";
  }
}

async function request<T>(
  baseUrl: string,
  apiKey: string,
  path: string,
  init?: RequestInit
): Promise<T> {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    throw new McpGroupsApiError(0, "Endpoint (API URL) is required");
  }
  if (!apiKey.trim()) {
    throw new McpGroupsApiError(0, "API key is required");
  }

  const response = await fetch(`${normalized}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new McpGroupsApiError(
      response.status,
      body?.error || `Request failed with status ${response.status}`
    );
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

// Servers older than the paginated endpoints return everything at once, without
// the pagination fields: treat that response as a single complete page.
function pageInfo(
  data: Partial<McpGroupsPage | AvailableMcpToolsPage>,
  itemCount: number,
  limit: number
) {
  if (data.totalPages === undefined) {
    return { page: 1, limit, total: itemCount, totalPages: 1 };
  }
  return {
    page: data.page ?? 1,
    limit: data.limit ?? limit,
    total: data.total ?? itemCount,
    totalPages: data.totalPages,
  };
}

export async function fetchAvailableMcpTools(
  baseUrl: string,
  apiKey: string,
  {
    page = 1,
    limit = 20,
    search = "",
  }: { page?: number; limit?: number; search?: string } = {}
): Promise<AvailableMcpToolsPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.set("search", search);
  const data = await request<Partial<AvailableMcpToolsPage>>(
    baseUrl,
    apiKey,
    `/mcp-tools?${params}`
  );
  const tools = data.tools ?? [];
  return { tools, ...pageInfo(data, tools.length, limit) };
}

export async function fetchAllAvailableMcpToolNames(
  baseUrl: string,
  apiKey: string
): Promise<string[]> {
  const names: string[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const result = await fetchAvailableMcpTools(baseUrl, apiKey, {
      page,
      limit: 100,
    });
    names.push(...result.tools.map((tool) => tool.name));
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  return names;
}

export async function fetchMcpGroups(
  baseUrl: string,
  apiKey: string,
  page = 1,
  limit = 12
): Promise<McpGroupsPage> {
  const data = await request<Partial<McpGroupsPage>>(
    baseUrl,
    apiKey,
    `/mcp-groups?page=${page}&limit=${limit}`
  );
  const groups = data.groups ?? [];
  return { groups, ...pageInfo(data, groups.length, limit) };
}

export function createMcpGroup(
  baseUrl: string,
  apiKey: string,
  input: { name: string; tools: string[] }
): Promise<CreateMcpGroupResponse> {
  return request<CreateMcpGroupResponse>(baseUrl, apiKey, "/mcp-groups", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function duplicateMcpGroup(
  baseUrl: string,
  apiKey: string,
  id: string,
  input: { name: string }
): Promise<DuplicateMcpGroupResponse> {
  return request<DuplicateMcpGroupResponse>(
    baseUrl,
    apiKey,
    `/mcp-groups/${encodeURIComponent(id)}/duplicate`,
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
}

export async function updateMcpGroup(
  baseUrl: string,
  apiKey: string,
  id: string,
  input: { name: string; tools: string[] }
): Promise<McpGroup> {
  const data = await request<{ group: McpGroup }>(
    baseUrl,
    apiKey,
    `/mcp-groups/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(input),
    }
  );
  return data.group;
}

export async function deleteMcpGroup(
  baseUrl: string,
  apiKey: string,
  id: string
): Promise<void> {
  await request<{ deleted: boolean }>(
    baseUrl,
    apiKey,
    `/mcp-groups/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

export function resetMcpGroupToken(
  baseUrl: string,
  apiKey: string,
  id: string
): Promise<ResetMcpGroupTokenResponse> {
  return request<ResetMcpGroupTokenResponse>(
    baseUrl,
    apiKey,
    `/mcp-groups/${encodeURIComponent(id)}/reset-token`,
    { method: "POST" }
  );
}

export async function removeMcpGroupTool(
  baseUrl: string,
  apiKey: string,
  id: string,
  toolName: string
): Promise<McpGroup> {
  const data = await request<{ group: McpGroup }>(
    baseUrl,
    apiKey,
    `/mcp-groups/${encodeURIComponent(id)}/tools/${encodeURIComponent(toolName)}`,
    { method: "DELETE" }
  );
  return data.group;
}
