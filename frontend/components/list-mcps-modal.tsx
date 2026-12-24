"use client";
import { useEffect, useRef, useState } from "react";
import { InfiniteScrollSentinel } from "@/components/infinite-scroll-sentinel";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import useRemoteConfig, { normalizeBaseUrl } from "@/hooks/useRemoteConfig";
import { McpFlow, parseMcpFlowSchema } from "@/types/mcp-flow";

const PAGE_SIZE = 20;

async function fetchMcpFlowsPage(
  { baseUrl, apiKey }: { baseUrl: string; apiKey: string },
  page: number
): Promise<{ tools: McpFlow[]; total: number; totalPages: number }> {
  const response = await fetch(
    `${normalizeBaseUrl(baseUrl)}/mcp-flows?page=${page}&limit=${PAGE_SIZE}`,
    { headers: { "Content-Type": "application/json", "api-key": apiKey } }
  );
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const data = await response.json();
  const tools: McpFlow[] = data.tools ?? [];
  // Older servers return everything at once, without the pagination fields.
  return {
    tools,
    total: data.total ?? tools.length,
    totalPages: data.totalPages ?? 1,
  };
}

interface ListMcpsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ListMcpsModal = ({ isOpen, onClose }: ListMcpsModalProps) => {
  const { baseUrl, apiKey, setBaseUrl, setApiKey, load } = useRemoteConfig();
  const [tools, setTools] = useState<McpFlow[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  // Only the latest request may update the list; older responses are ignored.
  const requestRef = useRef(0);
  const busyRef = useRef(false);
  // Connection the current list came from; the inputs may be half-edited.
  const searchedConfigRef = useRef({ baseUrl: "", apiKey: "" });
  const listRef = useRef<HTMLDivElement>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      load();
      setHasSearched(false);
    }
  }, [isOpen, load]);

  const handleClose = () => {
    requestRef.current += 1;
    busyRef.current = false;
    setTools([]);
    setTotal(0);
    setHasMore(false);
    setIsLoadingMore(false);
    setLoadMoreError(null);
    setHasSearched(false);
    setIsSearching(false);
    setDeletingId(null);
    onClose();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!baseUrl.trim()) {
      toast.error("Please enter the endpoint (API URL)");
      return;
    }
    if (!window.confirm(`Delete MCP "${name}"?`)) return;
    setDeletingId(id);
    try {
      const normalized = normalizeBaseUrl(baseUrl);
      const response = await fetch(
        `${normalized}/mcp-flows/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            "api-key": apiKey,
          },
        }
      );
      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.error || `Request failed with status ${response.status}`);
      }
      setTools((prev) => prev.filter((t) => t.id !== id));
      setTotal((prev) => Math.max(0, prev - 1));
      toast.success(`MCP "${name}" deleted`);
    } catch (error: any) {
      toast.error(`Failed to delete MCP: ${error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSearch = async () => {
    if (!baseUrl.trim()) {
      toast.error("Please enter the endpoint (API URL)");
      return;
    }
    const requestId = ++requestRef.current;
    const config = { baseUrl, apiKey };
    busyRef.current = true;
    setIsSearching(true);
    setIsLoadingMore(false);
    setLoadMoreError(null);
    try {
      const result = await fetchMcpFlowsPage(config, 1);
      if (requestId !== requestRef.current) return;
      searchedConfigRef.current = config;
      setTools(result.tools);
      setTotal(result.total);
      setHasMore(result.totalPages > 1);
      setHasSearched(true);
      listRef.current
        ?.closest('[data-slot="scroll-area-viewport"]')
        ?.scrollTo({ top: 0 });
      toast.success(`Found ${result.total} MCP flow(s)`);
    } catch (error: any) {
      if (requestId === requestRef.current) {
        toast.error(`Failed to list MCPs: ${error.message}`);
      }
    } finally {
      if (requestId === requestRef.current) {
        busyRef.current = false;
        setIsSearching(false);
      }
    }
  };

  const loadMore = async () => {
    if (busyRef.current) return;
    const requestId = ++requestRef.current;
    busyRef.current = true;
    setIsLoadingMore(true);
    setLoadMoreError(null);
    try {
      const knownIds = new Set(tools.map((tool) => tool.id));
      // Derived from the loaded count, so MCPs deleted here do not shift the
      // next page past MCPs that were never loaded.
      let page = Math.floor(tools.length / PAGE_SIZE) + 1;
      while (true) {
        const result = await fetchMcpFlowsPage(searchedConfigRef.current, page);
        if (requestId !== requestRef.current) return;

        const more = page < result.totalPages;
        if (more && result.tools.every((tool) => knownIds.has(tool.id))) {
          page += 1;
          continue;
        }
        setTools((previous) => {
          const ids = new Set(previous.map((tool) => tool.id));
          return [
            ...previous,
            ...result.tools.filter((tool) => !ids.has(tool.id)),
          ];
        });
        setTotal(result.total);
        setHasMore(more);
        return;
      }
    } catch (error: any) {
      if (requestId === requestRef.current) {
        setLoadMoreError(`Failed to load more MCPs: ${error.message}`);
      }
    } finally {
      if (requestId === requestRef.current) {
        busyRef.current = false;
        setIsLoadingMore(false);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="flex h-[90vh] flex-col sm:max-w-[95vw]">
        <DialogHeader>
          <DialogTitle>List MCPS</DialogTitle>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label htmlFor="list-mcps-endpoint">Endpoint</Label>
              <Input
                id="list-mcps-endpoint"
                type="text"
                placeholder="https://your-app.onrender.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="list-mcps-api-key">API Key</Label>
              <Input
                id="list-mcps-api-key"
                type="password"
                placeholder="Enter API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? "Searching..." : "Search"}
            </Button>
            {hasSearched && (
              <span className="text-sm text-muted-foreground">
                {tools.length} of {total}
              </span>
            )}
          </div>

          <ScrollArea className="min-h-0 flex-1">
            <div ref={listRef} className="pr-3 [overflow-wrap:anywhere]">
              {!hasSearched && tools.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Fill endpoint and api-key, then click Search to list registers
                  from table mcp-flows.
                </p>
              ) : tools.length === 0 && !hasMore ? (
                <p className="text-sm text-muted-foreground">No MCPs found.</p>
              ) : (
                <div className="space-y-3">
                  {tools.map((tool) => {
                    const schemaEntries = parseMcpFlowSchema(tool.schema);
                    return (
                      <div key={tool.id} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold">{tool.name}</p>
                            {tool.kind === "proxy" ? (
                              <span className="inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
                                proxy
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                flow
                              </span>
                            )}
                            {tool.server_name && (
                              <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
                                {tool.server_name}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {new Date(tool.created_at).toLocaleString()}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              title={`Delete ${tool.name}`}
                              disabled={deletingId === tool.id}
                              onClick={() => handleDelete(tool.id, tool.name)}
                            >
                              <Trash2 className="size-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {tool.description}
                        </p>
                        <p className="text-xs font-mono break-all">id: {tool.id}</p>
                        {tool.flow_request_id ? (
                          <p className="text-xs font-mono break-all">
                            flow_request_id: {tool.flow_request_id}
                          </p>
                        ) : (
                          <p className="text-xs font-mono text-muted-foreground">
                            flow_request_id: —
                          </p>
                        )}
                        {tool.flow_name && (
                          <p className="text-xs font-mono break-all">
                            flow_name: {tool.flow_name}
                          </p>
                        )}
                        {schemaEntries.length > 0 ? (
                          <div className="space-y-1">
                            <p className="text-xs font-semibold">schema:</p>
                            <ul className="text-xs space-y-1">
                              {schemaEntries.map((entry) => (
                                <li
                                  key={entry.key}
                                  className="font-mono bg-muted rounded px-2 py-1"
                                >
                                  {entry.key}: {entry.type}
                                  {entry.isRequired ? " (required)" : ""}
                                  {entry.description
                                    ? ` — ${entry.description}`
                                    : ""}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            schema: []
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <InfiniteScrollSentinel
                hasMore={hasMore && !isSearching}
                isLoading={isLoadingMore}
                error={loadMoreError}
                onLoadMore={() => void loadMore()}
                loadingText="Loading more MCPs..."
              />
            </div>
          </ScrollArea>
        </div>
        <DialogFooter>
          <Button onClick={handleClose} variant="outline">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ListMcpsModal;
