"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronDown, ChevronRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LogStepsList } from "@/components/logs-modal";
import { fetchFlowLogs, RemoteFlowLog } from "@/hooks/useRemoteFlows";

const ERROR_STEP_NAME = "__error__";

interface FlowLogsHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  flow: { remoteId: string; name: string } | null;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

const FlowLogsHistoryModal = ({ isOpen, onClose, flow }: FlowLogsHistoryModalProps) => {
  const [runs, setRuns] = useState<RemoteFlowLog[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadPage = useCallback(
    async (nextPage: number) => {
      if (!flow) return;
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetchFlowLogs(flow.remoteId, nextPage);
        setRuns((prev) => (nextPage === 1 ? result.logs : [...prev, ...result.logs]));
        setPage(result.page);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      } catch (err: any) {
        setError(`Failed to load logs: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    },
    [flow],
  );

  useEffect(() => {
    if (!isOpen) return;
    setRuns([]);
    setExpandedId(null);
    loadPage(1);
  }, [isOpen, loadPage]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[800px] flex flex-col max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Logs history{flow?.name ? `: ${flow.name}` : ""}
          </DialogTitle>
          <DialogDescription>
            Each item is one execution of the flow. Open it to see the output of every step.
            {total > 0 && ` ${total} execution${total === 1 ? "" : "s"} recorded.`}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 overflow-auto pr-4 -mr-4">
          <div className="space-y-2 py-2">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {!error && !isLoading && runs.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No executions yet.
              </div>
            )}
            {runs.map((run) => {
              const steps = Array.isArray(run.data) ? run.data : [];
              const hasError = steps.some((step) => step.step === ERROR_STEP_NAME);
              const isExpanded = expandedId === run.id;
              return (
                <div key={run.id} className="border rounded-lg">
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-muted/50 cursor-pointer"
                    onClick={() => setExpandedId(isExpanded ? null : run.id)}
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0" />
                    )}
                    <span className="font-medium">{formatDate(run.executed_at)}</span>
                    <span className="text-muted-foreground">
                      {steps.length} step{steps.length === 1 ? "" : "s"}
                    </span>
                    {hasError && (
                      <span className="ml-auto rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                        Error
                      </span>
                    )}
                  </button>
                  {isExpanded && (
                    <div className="space-y-4 border-t p-4">
                      {steps.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No steps recorded.</p>
                      ) : (
                        <LogStepsList logs={steps} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
            {isLoading && (
              <div className="text-center py-4 text-sm text-muted-foreground">
                Loading logs...
              </div>
            )}
          </div>
        </ScrollArea>

        <DialogFooter>
          {page < totalPages && (
            <Button variant="outline" disabled={isLoading} onClick={() => loadPage(page + 1)}>
              Load more
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FlowLogsHistoryModal;
