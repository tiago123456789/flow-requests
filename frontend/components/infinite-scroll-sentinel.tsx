"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InfiniteScrollSentinelProps {
  hasMore: boolean;
  isLoading: boolean;
  error: string | null;
  onLoadMore: () => void;
  loadingText: string;
}

/**
 * Place after a list to load its next page when the end is scrolled into view.
 * Works inside a ScrollArea or directly on the page.
 */
export function InfiniteScrollSentinel({
  hasMore,
  isLoading,
  error,
  onLoadMore,
  loadingText,
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  // Observing again after each load reports the current visibility, so loading
  // continues when a page is too short to fill the scroll area.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore || isLoading || error) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current();
        }
      },
      {
        root: sentinel.closest('[data-slot="scroll-area-viewport"]'),
        rootMargin: "200px",
      }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoading, error]);

  return (
    <div ref={sentinelRef} className="min-h-px">
      {isLoading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-2 py-3 text-sm text-muted-foreground"
        >
          <Loader2 className="size-4 animate-spin" />
          {loadingText}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-3 py-3 text-sm text-red-700"
        >
          {error}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onLoadMore}
          >
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  );
}
