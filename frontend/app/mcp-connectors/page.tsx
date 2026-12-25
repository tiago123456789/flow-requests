"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Download, ExternalLink, Search } from "lucide-react";
import { InfiniteScrollSentinel } from "@/components/infinite-scroll-sentinel";
import RegisterMcpServerModal from "@/components/register-mcp-server-modal";
import { RemoteNotConfiguredNotice } from "@/components/remote-not-configured-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useSavedRemoteConfig } from "@/hooks/useRemoteConfig";
import { fetchMcpConnectors } from "@/services/mcp-connectors.service";
import type { McpConnector } from "@/types/mcp-connector";

const SEARCH_DEBOUNCE_MS = 300;

export default function McpConnectorsPage() {
  const { baseUrl, apiKey, isConfigured } = useSavedRemoteConfig();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [connectors, setConnectors] = useState<McpConnector[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [installing, setInstalling] = useState<McpConnector | null>(null);
  // Last page loaded for the current search.
  const pageRef = useRef(0);
  // Only the latest request may update the list; older responses are ignored.
  const requestRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(
      () => setSearch(searchInput.trim()),
      SEARCH_DEBOUNCE_MS
    );
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadPage = useCallback(
    async (page: number) => {
      const requestId = ++requestRef.current;
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchMcpConnectors(baseUrl, apiKey, {
          page,
          search,
        });
        if (requestId !== requestRef.current) return;
        pageRef.current = page;
        setConnectors((previous) => {
          if (page === 1) return result.connectors;
          const ids = new Set(previous.map((connector) => connector.id));
          return [
            ...previous,
            ...result.connectors.filter((connector) => !ids.has(connector.id)),
          ];
        });
        setTotal(result.total);
        setHasMore(page < result.totalPages);
      } catch (loadError) {
        if (requestId !== requestRef.current) return;
        const message =
          loadError instanceof Error ? loadError.message : "Unexpected error";
        setError(`Failed to load connectors: ${message}`);
      } finally {
        if (requestId === requestRef.current) setIsLoading(false);
      }
    },
    [baseUrl, apiKey, search]
  );

  useEffect(() => {
    requestRef.current += 1;
    pageRef.current = 0;
    setConnectors([]);
    setTotal(0);
    setHasMore(false);
    setIsLoading(false);
    setError(null);
    if (isConfigured) void loadPage(1);
  }, [isConfigured, loadPage]);

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto space-y-6 p-6 pb-24">
        <div className="space-y-2">
          <Link href="/workflows/list">
            <Button variant="outline" size="sm">
              <ArrowLeft />
              Flows
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">MCP Connectors</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Find an MCP server and install it. The setup is filled in for you;
            add your own values, such as API keys, and import its tools.
          </p>
        </div>

        <RemoteNotConfiguredNotice />

        <div className="relative max-w-xl">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search connectors"
            placeholder="Search by name or description"
            className="pl-9"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Connectors</h2>
          <Badge variant="secondary">{total}</Badge>
        </div>

        {isConfigured && !isLoading && !error && connectors.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              {search
                ? `No connectors match "${search}".`
                : "No connectors found."}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {connectors.map((connector) => (
            <Card key={connector.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <CardTitle
                    className="min-w-0 truncate text-lg"
                    title={connector.name}
                  >
                    {connector.name}
                  </CardTitle>
                  <div className="flex shrink-0 gap-1">
                    {connector.command && (
                      <Badge variant="outline" className="font-mono">
                        {connector.command}
                      </Badge>
                    )}
                    <Badge variant="secondary">
                      {connector.protocol === "http" ? "HTTP" : "stdio"}
                    </Badge>
                  </div>
                </div>
                <CardDescription>{connector.description}</CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex items-center justify-between gap-2">
                {connector.link ? (
                  <a
                    href={connector.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${connector.name} project`}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:underline"
                  >
                    <ExternalLink className="size-4" />
                    View project
                  </a>
                ) : (
                  <span />
                )}
                <Button
                  size="sm"
                  aria-label={`Install ${connector.name}`}
                  onClick={() => setInstalling(connector)}
                >
                  <Download />
                  Install
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <InfiniteScrollSentinel
          hasMore={hasMore}
          isLoading={isLoading}
          error={error}
          onLoadMore={() => void loadPage(pageRef.current + 1)}
          loadingText="Loading connectors..."
        />
      </div>

      <RegisterMcpServerModal
        isOpen={installing !== null}
        onClose={() => setInstalling(null)}
        connector={installing}
      />
    </main>
  );
}
