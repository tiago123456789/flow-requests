import { normalizeBaseUrl } from "@/hooks/useRemoteConfig";
import type { McpConnectorsPage } from "@/types/mcp-connector";

export async function fetchMcpConnectors(
  baseUrl: string,
  apiKey: string,
  {
    page = 1,
    limit = 12,
    search = "",
  }: { page?: number; limit?: number; search?: string } = {}
): Promise<McpConnectorsPage> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search) params.set("search", search);

  const response = await fetch(
    `${normalizeBaseUrl(baseUrl)}/mcp-connectors?${params}`,
    { headers: { "api-key": apiKey } }
  );
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      body?.error || `Request failed with status ${response.status}`
    );
  }
  return response.json();
}
