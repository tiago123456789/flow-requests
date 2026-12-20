"use client";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type WorkflowSource = "local" | "remote";

interface WorkflowRowActionsProps {
  workflow: any;
  source: WorkflowSource;
  onDelete: (workflow: any) => void;
  onEdit: (workflow: any) => void;
  onDuplicate: (workflow: any) => void;
  onConvertToN8n: (workflow: any) => void;
  onRunFromAnywhere: (workflow: any) => void;
  onSaveFlowRequest?: (workflow: any) => void;
  onCreateMcpTool: (workflow: any) => void;
  onSchedule: (workflow: any) => void;
  onFormBuilder: (workflow: any) => void;
  onViewLogs?: (workflow: any) => void;
  onRemoveForm?: (workflow: any) => void;
  onRemoveScheduler?: (workflow: any) => void;
  onRemoveMcpTools?: (workflow: any) => void;
}

const WorkflowRowActions = ({
  workflow,
  source,
  onDelete,
  onEdit,
  onDuplicate,
  onConvertToN8n,
  onRunFromAnywhere,
  onSaveFlowRequest,
  onCreateMcpTool,
  onSchedule,
  onFormBuilder,
  onViewLogs,
  onRemoveForm,
  onRemoveScheduler,
  onRemoveMcpTools,
}: WorkflowRowActionsProps) => {
  const canRemoveForm = source === "remote" && workflow.hasForm && onRemoveForm;
  const canRemoveScheduler =
    source === "remote" && workflow.hasScheduler && onRemoveScheduler;
  const canRemoveMcp = source === "remote" && workflow.hasMcp && onRemoveMcpTools;
  const hasRemoveActions = canRemoveForm || canRemoveScheduler || canRemoveMcp;

  return (
    <DropdownMenu dir="ltr" modal={false}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => onDelete(workflow)}>
            Delete
          </DropdownMenuItem>
          {source === "local" && (
            <DropdownMenuItem onClick={() => onEdit(workflow)}>
              Edit
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => onDuplicate(workflow)}>
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onConvertToN8n(workflow)}>
            Convert to N8N
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onRunFromAnywhere(workflow)}>
            Run from anywhere
          </DropdownMenuItem>
          {source === "local" && onSaveFlowRequest && (
            <DropdownMenuItem onClick={() => onSaveFlowRequest(workflow)}>
              Save flow request
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => onCreateMcpTool(workflow)}>
            Create a MCP&apos;s tool
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onSchedule(workflow)}>
            Schedule automation
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onFormBuilder(workflow)}>
            Form Builder
          </DropdownMenuItem>
          {source === "remote" && onViewLogs && (
            <DropdownMenuItem onClick={() => onViewLogs(workflow)}>
              Logs history
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        {hasRemoveActions && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {canRemoveForm && (
                <DropdownMenuItem onClick={() => onRemoveForm(workflow)}>
                  Remove form
                </DropdownMenuItem>
              )}
              {canRemoveScheduler && (
                <DropdownMenuItem onClick={() => onRemoveScheduler(workflow)}>
                  Remove Scheduler
                </DropdownMenuItem>
              )}
              {canRemoveMcp && (
                <DropdownMenuItem onClick={() => onRemoveMcpTools(workflow)}>
                  Remove MCP tools
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default WorkflowRowActions;
