"use client";
import { useCallback, useRef, useState } from "react";
import { getRemoteConfig, normalizeBaseUrl } from "@/hooks/useRemoteConfig";

export interface RemoteFlowSchedule {
  id: string;
  cron_expression: string;
  next_execution_at: string;
}

export interface RemoteFlowMcpTool {
  id: string;
  name: string;
  description: string;
}

export interface RemoteFlowForm {
  id: string;
  description: string;
  created_at: string;
}

export interface RemoteFlowLog {
  id: string;
  flow_request_id: string | null;
  executed_at: string;
  data: Array<{ step: string; input?: any; output?: any }>;
}

export interface RemoteFlowLogsPage {
  logs: RemoteFlowLog[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RemoteFlow {
  id: string;
  remoteId: string;
  name: string;
  description: string | null;
  plugins: any[];
  hasScheduler: boolean;
  hasForm: boolean;
  hasMcp: boolean;
  schedules: RemoteFlowSchedule[];
  mcpTools: RemoteFlowMcpTool[];
  forms: RemoteFlowForm[];
  data: {
    name: string;
    nodes: any[];
    envData: any[];
    originalWorkflow?: { nodes: any[]; edges: any[] };
  };
}

interface RemoteFlowsResponse {
  data: Array<{
    id: string;
    name: string;
    description: string | null;
    flow: { data?: { [key: string]: any } } | null;
    plugins: any[];
    schedules?: RemoteFlowSchedule[];
    mcp_tools?: RemoteFlowMcpTool[];
    forms?: RemoteFlowForm[];
    hasScheduler?: boolean;
    hasForm?: boolean;
    hasMcp?: boolean;
  }>;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

type RemoteFlowResource = "forms" | "schedules" | "mcp-tools";

export const REMOTE_NOT_CONFIGURED_ERROR =
  "Remote is not configured. Use Actions > Configure remote first.";

function toRemoteFlow(item: RemoteFlowsResponse["data"][number]): RemoteFlow {
  const flowData = item.flow?.data || {};
  return {
    id: item.id,
    remoteId: item.id,
    name: item.name,
    description: item.description,
    plugins: Array.isArray(item.plugins) ? item.plugins : [],
    hasScheduler: item.hasScheduler ?? (item.schedules?.length ?? 0) > 0,
    hasForm: item.hasForm ?? (item.forms?.length ?? 0) > 0,
    hasMcp: item.hasMcp ?? (item.mcp_tools?.length ?? 0) > 0,
    schedules: Array.isArray(item.schedules) ? item.schedules : [],
    mcpTools: Array.isArray(item.mcp_tools) ? item.mcp_tools : [],
    forms: Array.isArray(item.forms) ? item.forms : [],
    data: {
      name: item.name,
      nodes: Array.isArray(flowData.nodes) ? flowData.nodes : [],
      envData: Array.isArray(flowData.envData) ? flowData.envData : [],
      originalWorkflow: flowData.originalWorkflow?.nodes
        ? flowData.originalWorkflow
        : undefined,
    },
  };
}

async function parseError(response: Response): Promise<Error> {
  const body = await response.json().catch(() => null);
  return new Error(body?.error || `Request failed with status ${response.status}`);
}

async function requestFlowById(
  id: string,
  init: RequestInit = {},
): Promise<any> {
  const { baseUrl, apiKey } = getRemoteConfig();
  if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
  const response = await fetch(
    `${normalizeBaseUrl(baseUrl)}/flow-requests/${encodeURIComponent(id)}`,
    { ...init, headers: { ...init.headers, "api-key": apiKey } },
  );
  if (response.ok) return response.json();

  const body = await response.json().catch(() => null);
  // Servers without these routes answer a plain-text 404.
  if (response.status === 404 && !body?.error) {
    throw new Error(
      "This remote server doesn't support editing flows yet. Update your run-flow-request-remotely server.",
    );
  }
  throw new Error(body?.error || `Request failed with status ${response.status}`);
}

export async function fetchRemoteFlow(id: string): Promise<RemoteFlow> {
  return toRemoteFlow(await requestFlowById(id));
}

/** Updates an existing remote flow by id; never creates a new one. */
export async function updateRemoteFlow(
  id: string,
  payload: {
    plugins: any[];
    flow: {
      data: {
        nodes: any[];
        envData: any[];
        originalWorkflow: { nodes: any[]; edges: any[] };
      };
    };
  },
): Promise<void> {
  await requestFlowById(id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** The flow's own plugins plus the local ones it does not have yet. */
export function mergePlugins(flowPlugins: any[], localPlugins: any[]): any[] {
  const known = new Set(flowPlugins.map((plugin) => plugin.libraryName));
  return [
    ...flowPlugins,
    ...localPlugins.filter((plugin) => !known.has(plugin.libraryName)),
  ];
}

export async function fetchFlowLogs(
  id: string,
  page = 1,
  limit = 10,
): Promise<RemoteFlowLogsPage> {
  const { baseUrl, apiKey } = getRemoteConfig();
  if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  const response = await fetch(
    `${normalizeBaseUrl(baseUrl)}/flow-requests/${id}/logs?${params}`,
    { headers: { "api-key": apiKey } },
  );
  if (!response.ok) throw await parseError(response);
  const body = await response.json();
  const logs: RemoteFlowLog[] = (body.logs || []).map((log: any) => ({
    ...log,
    data: typeof log.data === "string" ? JSON.parse(log.data) : log.data || [],
  }));
  // Older servers return only { logs } (latest 10, no pagination).
  return {
    logs,
    page: body.page ?? 1,
    limit: body.limit ?? limit,
    total: body.total ?? logs.length,
    totalPages: body.totalPages ?? 1,
  };
}

const useRemoteFlows = (limit = 10) => {
  const [flows, setFlows] = useState<RemoteFlow[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  // Ref keeps the active filter without changing fetchFlows' identity,
  // so page-only refreshes (pagination, deletes, modal closes) keep the filter.
  const nameRef = useRef("");

  const fetchFlows = useCallback(
    async (nextPage = 1, nextName: string = nameRef.current) => {
      nameRef.current = nextName;
      setName(nextName);
      const { baseUrl, apiKey } = getRemoteConfig();
      if (!baseUrl) {
        setFlows([]);
        setTotal(0);
        setTotalPages(1);
        setError(REMOTE_NOT_CONFIGURED_ERROR);
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: String(limit),
        });
        if (nextName) params.set("name", nextName);
        const response = await fetch(
          `${normalizeBaseUrl(baseUrl)}/flow-requests?${params}`,
          { headers: { "api-key": apiKey } },
        );
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(
            body?.error || `Request failed with status ${response.status}`,
          );
        }
        const body: RemoteFlowsResponse = await response.json();
        setFlows((body.data || []).map(toRemoteFlow));
        setPage(body.page);
        setTotal(body.total);
        setTotalPages(body.totalPages);
      } catch (err: any) {
        setFlows([]);
        setError(`Failed to load remote flows: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    },
    [limit],
  );

  const deleteFlow = useCallback(
    async (id: string) => {
      const { baseUrl, apiKey } = getRemoteConfig();
      if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
      const response = await fetch(
        `${normalizeBaseUrl(baseUrl)}/flow-requests/${id}`,
        { method: "DELETE", headers: { "api-key": apiKey } },
      );
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(
          body?.error || `Request failed with status ${response.status}`,
        );
      }
      // Step back a page when the last row of the page was removed.
      const targetPage = flows.length === 1 && page > 1 ? page - 1 : page;
      await fetchFlows(targetPage);
    },
    [fetchFlows, flows.length, page],
  );

  const renameFlow = useCallback(
    async (id: string, newName: string) => {
      const { baseUrl, apiKey } = getRemoteConfig();
      if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
      const response = await fetch(
        `${normalizeBaseUrl(baseUrl)}/flow-requests/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "api-key": apiKey },
          body: JSON.stringify({ name: newName }),
        },
      );
      if (!response.ok) throw await parseError(response);
      await fetchFlows(page);
    },
    [fetchFlows, page],
  );

  const duplicateFlow = useCallback(
    async (id: string): Promise<{ id: string; name: string }> => {
      const { baseUrl, apiKey } = getRemoteConfig();
      if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
      const response = await fetch(
        `${normalizeBaseUrl(baseUrl)}/flow-requests/${id}/duplicate`,
        { method: "POST", headers: { "api-key": apiKey } },
      );
      if (!response.ok) throw await parseError(response);
      const created = await response.json();
      await fetchFlows(page);
      return created;
    },
    [fetchFlows, page],
  );

  const removeFlowResource = useCallback(
    async (id: string, resource: RemoteFlowResource) => {
      const { baseUrl, apiKey } = getRemoteConfig();
      if (!baseUrl) throw new Error(REMOTE_NOT_CONFIGURED_ERROR);
      const response = await fetch(
        `${normalizeBaseUrl(baseUrl)}/flow-requests/${id}/${resource}`,
        { method: "DELETE", headers: { "api-key": apiKey } },
      );
      if (!response.ok) throw await parseError(response);
      await fetchFlows(page);
    },
    [fetchFlows, page],
  );

  const removeForms = useCallback(
    (id: string) => removeFlowResource(id, "forms"),
    [removeFlowResource],
  );
  const removeSchedules = useCallback(
    (id: string) => removeFlowResource(id, "schedules"),
    [removeFlowResource],
  );
  const removeMcpTools = useCallback(
    (id: string) => removeFlowResource(id, "mcp-tools"),
    [removeFlowResource],
  );

  return {
    flows,
    page,
    limit,
    total,
    totalPages,
    isLoading,
    error,
    name,
    fetchFlows,
    deleteFlow,
    renameFlow,
    duplicateFlow,
    removeForms,
    removeSchedules,
    removeMcpTools,
  };
};

export default useRemoteFlows;
