"use client";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Bot, Clock, FileText, Pencil, Settings } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import FlowLogsHistoryModal from "@/components/flow-logs-history-modal";
import React, { useCallback, useEffect, useState } from "react";
import useWorkflow from "@/hooks/useWorkflow";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WorkflowRowActions, {
  WorkflowSource,
} from "@/components/workflow-row-actions";
import useRemoteFlows, {
  REMOTE_NOT_CONFIGURED_ERROR,
} from "@/hooks/useRemoteFlows";
import { ToastContainer, toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useCustomNode from "@/hooks/useCustomPlugin";
import FormBuilderModal from "@/components/form-builder-modal";
import ConfigureRemoteModal from "@/components/configure-remote-modal";
import ListMcpsModal from "@/components/list-mcps-modal";
import CreateMcpToolModal from "@/components/create-mcp-tool-modal";
import ScheduleFlowModal from "@/components/schedule-flow-modal";
import ListScheduledFlowsModal from "@/components/list-scheduled-flows-modal";
import ListFormsModal from "@/components/list-forms-modal";
import RegisterMcpServerModal from "@/components/register-mcp-server-modal";
import useRemoteConfig, {
  getRemoteConfig,
  normalizeBaseUrl,
} from "@/hooks/useRemoteConfig";

const WorkflowsList = () => {
  const {
    importFlows,
    exportFlows,
    deleteWorkflow,
    renameWorkflow,
    duplicateWorkflow,
    workflows,
    getWorkflows,
  } = useWorkflow();
  const { fetchPackages, packages } = useCustomNode();
  const { load } = useRemoteConfig();
  const router = useRouter();
  const remoteFlows = useRemoteFlows();
  const [activeTab, setActiveTab] = useState<WorkflowSource>("local");
  const [selectedFlowForLogs, setSelectedFlowForLogs] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any>(null);
  const [isRunModalOpen, setIsRunModalOpen] = useState(false);
  const [selectedWorkflowForRun, setSelectedWorkflowForRun] = useState<any>(null);
  const [remoteEndpoint, setRemoteEndpoint] = useState("");
  const [remoteApiKey, setRemoteApiKey] = useState("");
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [selectedWorkflowForSave, setSelectedWorkflowForSave] = useState<any>(null);
  const [saveApiUrl, setSaveApiUrl] = useState("");
  const [saveApiKey, setSaveApiKey] = useState("");
  const [savedWebhookId, setSavedWebhookId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isFormBuilderOpen, setIsFormBuilderOpen] = useState(false);
  const [selectedWorkflowForForm, setSelectedWorkflowForForm] = useState<any>(null);
  const [isConfigureRemoteOpen, setIsConfigureRemoteOpen] = useState(false);
  const [isListMcpsOpen, setIsListMcpsOpen] = useState(false);
  const [isListScheduledFlowsOpen, setIsListScheduledFlowsOpen] = useState(false);
  const [isListFormsOpen, setIsListFormsOpen] = useState(false);
  const [isCreateMcpOpen, setIsCreateMcpOpen] = useState(false);
  const [isRegisterMcpServerOpen, setIsRegisterMcpServerOpen] = useState(false);
  const [selectedWorkflowForMcp, setSelectedWorkflowForMcp] = useState<any>(null);
  const [isScheduleFlowOpen, setIsScheduleFlowOpen] = useState(false);
  const [selectedWorkflowForSchedule, setSelectedWorkflowForSchedule] = useState<any>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const promptText = `Role: You are an expert integration engineer specializing in workflow automation and JSON schema mapping.
Task: Convert a custom "Flow Remote Execution" JSON object into a standard n8n workflow JSON file.
Input Data:  ${selectedWorkflow ? JSON.stringify(selectedWorkflow.data) : ""}
Mapping Rules:
Nodes:
type: "start" → Map to n8n-nodes-base.manualTrigger (Version 1).
type: "api" → Map to n8n-nodes-base.httpRequest (Version 4.1).
HTTP Request Logic:
Use the endpoint field from the source for the n8n url.
Use the method field (GET, POST, etc.).
If body contains data, set sendBody: true, specifyBody: "json", and format the jsonBody.
Expressions: - Translate source syntax {{this.state.steps.[NODE_NAME].output}} into n8n expression syntax {{ $[NODE_NAME].item.json }} or {{ $json }} if it refers to the immediate previous node.
Layout: - Preserve the x and y coordinates but scale them (e.g., multiply by 1.2) to fit the n8n grid.
Connections:
Reconstruct the connections object based on the edges or the sequential order defined in the source.
Output Format:
Return only the raw JSON code for the n8n workflow. Ensure the JSON is valid and ready to be imported or pasted directly into n8n.
Why this works:
Role Definition: By assigning the "Integration Engineer" role, the AI prioritizes technical accuracy in the JSON structure.
Explicit Mapping: It explicitly tells the AI which n8n node types to use for your specific source types (e.g., mapping "start" to "manualTrigger").
Version Control: Specifying typeVersion: 4.1 for the HTTP Request ensures compatibility with the latest n8n features.
Expression Handling: It solves the hardest part of conversion: translating how data is referenced between steps (from this.state.steps to $json).
Output Constraint: By asking for "only raw JSON," you ensure the response is clean and can be saved directly as a .json file.`;

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(promptText);
      toast.success("Prompt copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy prompt");
    }
  };

  const getFlowToCurl = (): { data: { nodes: any; envData: any; } } => {
    return {
      data: {
        nodes: selectedWorkflowForRun?.data?.nodes,
        envData: selectedWorkflowForRun?.data?.envData
      }
    }
  };

  const remoteCurlCommand = `curl -X POST "${remoteEndpoint || "YOUR_RENDER_APPLICATION_URL_HERE"}" \\
-H "api-key: ${remoteApiKey || "API_KEY_VALUE_HERE"}" \\
-H "Content-Type: application/json" \\
-d '{
  "plugins": ${JSON.stringify(selectedWorkflowForRun?.plugins ?? packages ?? [])},
  "flow": ${JSON.stringify(getFlowToCurl())}
}'`;

  const copyCurlCommand = async () => {
    try {
      await navigator.clipboard.writeText(remoteCurlCommand);
      toast.success("Curl command copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy curl command");
    }
  };

  const saveFlowRequest = async () => {
    if (!saveApiUrl.trim()) {
      toast.error("Please enter the API URL");
      return;
    }
    if (!saveApiKey.trim()) {
      toast.error("Please enter the API Key");
      return;
    }

    setIsSaving(true);
    try {
      console.log(selectedWorkflowForSave)
      const baseUrl = normalizeBaseUrl(saveApiUrl);
      const requestBody = {
        name: selectedWorkflowForSave.name,
        plugins: packages || [],
        flow: {
          data: {
            nodes: selectedWorkflowForSave.data.nodes,
            envData: selectedWorkflowForSave.data.envData,
            originalWorkflow: selectedWorkflowForSave.data.originalWorkflow,
          },
        },
      };

      const response = await fetch(`${baseUrl}/flow-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": saveApiKey,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setSavedWebhookId(data.id);
      toast.success("Flow request saved successfully!");
    } catch (error: any) {
      toast.error(`Failed to save flow request: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const savedWebhookCurl = savedWebhookId
    ? `curl -X POST "${normalizeBaseUrl(saveApiUrl)}/webhooks/${savedWebhookId}/run" \\
-H "api-key: ${saveApiKey}" \\
-H "Content-Type: application/json"`
    : "";

  const copySavedWebhookCurl = async () => {
    try {
      await navigator.clipboard.writeText(savedWebhookCurl);
      toast.success("Webhook curl command copied to clipboard");
    } catch (error) {
      toast.error("Failed to copy curl command");
    }
  };

  const resetSaveModal = () => {
    setIsSaveModalOpen(false);
    setSelectedWorkflowForSave(null);
    setSaveApiUrl("");
    setSaveApiKey("");
    setSavedWebhookId(null);
  };

  useEffect(() => {
    getWorkflows();
    fetchPackages();
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab === "remote") setActiveTab("remote");
  }, []);

  const { fetchFlows: fetchRemoteFlows } = remoteFlows;
  useEffect(() => {
    if (activeTab === "remote") fetchRemoteFlows(1);
  }, [activeTab, fetchRemoteFlows]);

  // Debounced server-side name filter; a new filter always resets to page 1.
  const [nameFilter, setNameFilter] = useState("");
  const appliedNameFilter = remoteFlows.name;
  useEffect(() => {
    if (activeTab !== "remote") return;
    const term = nameFilter.trim();
    if (term === appliedNameFilter) return;
    const timer = setTimeout(() => fetchRemoteFlows(1, term), 400);
    return () => clearTimeout(timer);
  }, [nameFilter, appliedNameFilter, activeTab, fetchRemoteFlows]);

  const changeTab = (value: string) => {
    const tab: WorkflowSource = value === "remote" ? "remote" : "local";
    setActiveTab(tab);
    const params = new URLSearchParams(window.location.search);
    if (tab === "remote") params.set("tab", "remote");
    else params.delete("tab");
    const query = params.toString();
    router.replace(`/workflows/list${query ? `?${query}` : ""}`);
  };

  const closeConfigureRemote = useCallback(() => {
    setIsConfigureRemoteOpen(false);
    if (activeTab === "remote") fetchRemoteFlows(1);
  }, [activeTab, fetchRemoteFlows]);

  const pluginsFor = (workflow: any) => workflow?.plugins ?? packages ?? [];

  const handleDelete = async (workflow: any, source: WorkflowSource) => {
    if (source === "local") {
      deleteWorkflow(workflow.id);
      return;
    }
    if (!confirm(`Delete remote flow "${workflow.name}"? This also removes its MCP tools, schedules and forms.`)) {
      return;
    }
    try {
      await remoteFlows.deleteFlow(workflow.remoteId);
      toast.success("Remote flow deleted");
    } catch (error: any) {
      toast.error(`Failed to delete remote flow: ${error.message}`);
    }
  };

  const handleRemoveResource = async (
    workflow: any,
    label: string,
    remove: (id: string) => Promise<void>,
  ) => {
    if (!confirm(`Remove ${label} from remote flow "${workflow.name}"?`)) {
      return;
    }
    try {
      await remove(workflow.remoteId);
      toast.success(`Removed ${label} from "${workflow.name}"`);
    } catch (error: any) {
      toast.error(`Failed to remove ${label}: ${error.message}`);
    }
  };

  const rowKey = (workflow: any, source: WorkflowSource) =>
    `${source}-${workflow.id}`;

  const startRename = (workflow: any, source: WorkflowSource) => {
    setEditingKey(rowKey(workflow, source));
    setEditingName(workflow.name ?? "");
  };

  const cancelRename = () => {
    setEditingKey(null);
    setEditingName("");
  };

  const handleRename = async (workflow: any, source: WorkflowSource) => {
    const name = editingName.trim();
    if (!name || isSavingName) return;
    if (name === workflow.name) {
      cancelRename();
      return;
    }
    setIsSavingName(true);
    try {
      if (source === "local") {
        await renameWorkflow(workflow.id, name);
      } else {
        await remoteFlows.renameFlow(workflow.remoteId, name);
      }
      toast.success("Flow renamed");
      cancelRename();
    } catch (error: any) {
      toast.error(`Failed to rename flow: ${error.message}`);
    } finally {
      setIsSavingName(false);
    }
  };

  const handleDuplicate = async (workflow: any, source: WorkflowSource) => {
    try {
      const name =
        source === "local"
          ? await duplicateWorkflow(workflow.id)
          : (await remoteFlows.duplicateFlow(workflow.remoteId)).name;
      toast.success(`Flow duplicated as "${name}"`);
    } catch (error: any) {
      toast.error(`Failed to duplicate flow: ${error.message}`);
    }
  };

  const renderNameCell = (workflow: any, source: WorkflowSource) => {
    if (editingKey !== rowKey(workflow, source)) {
      return (
        <div className="flex items-center gap-2">
          <span>{workflow.name}</span>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            aria-label="Rename flow"
            title="Rename flow"
            onClick={() => startRename(workflow, source)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2">
        <Input
          autoFocus
          aria-label="Flow name"
          className="h-8 max-w-xs"
          value={editingName}
          disabled={isSavingName}
          onChange={(e) => setEditingName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleRename(workflow, source);
            if (e.key === "Escape") cancelRename();
          }}
        />
        <Button
          size="sm"
          disabled={!editingName.trim() || isSavingName}
          onClick={() => handleRename(workflow, source)}
        >
          {isSavingName ? "Saving..." : "Save"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={isSavingName}
          onClick={cancelRename}
        >
          Cancel
        </Button>
      </div>
    );
  };

  const handleEdit = (workflow: any, source: WorkflowSource) => {
    const remoteParam = source === "remote" ? "&editionModeRemotely=true" : "";
    router.push(`/workflows/edit?id=${workflow.id}${remoteParam}`);
  };

  const renderRowActions = (workflow: any, source: WorkflowSource) => (
    <WorkflowRowActions
      workflow={workflow}
      source={source}
      onDelete={(w) => handleDelete(w, source)}
      onEdit={(w) => handleEdit(w, source)}
      onDuplicate={(w) => handleDuplicate(w, source)}
      onConvertToN8n={(w) => {
        setSelectedWorkflow(w);
        setIsModalOpen(true);
      }}
      onRunFromAnywhere={(w) => {
        setSelectedWorkflowForRun(w);
        const remote = getRemoteConfig();
        setRemoteEndpoint(remote.baseUrl);
        setRemoteApiKey(remote.apiKey);
        setIsRunModalOpen(true);
      }}
      onSaveFlowRequest={(w) => {
        setSelectedWorkflowForSave(w);
        load();
        const remote = getRemoteConfig();
        setSaveApiUrl(remote.baseUrl);
        setSaveApiKey(remote.apiKey);
        setIsSaveModalOpen(true);
      }}
      onCreateMcpTool={(w) => {
        setSelectedWorkflowForMcp(w);
        setIsCreateMcpOpen(true);
      }}
      onSchedule={(w) => {
        setSelectedWorkflowForSchedule(w);
        setIsScheduleFlowOpen(true);
      }}
      onFormBuilder={(w) => {
        setSelectedWorkflowForForm(w);
        setIsFormBuilderOpen(true);
      }}
      onViewLogs={(w) => setSelectedFlowForLogs(w)}
      onRemoveForm={(w) => handleRemoveResource(w, "form", remoteFlows.removeForms)}
      onRemoveScheduler={(w) =>
        handleRemoveResource(w, "scheduler", remoteFlows.removeSchedules)
      }
      onRemoveMcpTools={(w) =>
        handleRemoveResource(w, "MCP tools", remoteFlows.removeMcpTools)
      }
    />
  );

  const formatDateTime = (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  };

  const renderScheduleCell = (workflow: any) => {
    const schedules: any[] = workflow.schedules || [];
    if (!workflow.hasScheduler) return <span className="text-gray-400">—</span>;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex items-center gap-1 text-blue-600 cursor-help"
            aria-label="Flow has a scheduler configured"
          >
            <Clock className="h-4 w-4" />
            {schedules.length > 1 && <span className="text-xs">{schedules.length}</span>}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1">
            <p className="font-semibold">Scheduler configured</p>
            {schedules.map((schedule) => (
              <p key={schedule.id}>
                <code>{schedule.cron_expression}</code> · next run{" "}
                {formatDateTime(schedule.next_execution_at)}
              </p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  };

  const renderMcpCell = (workflow: any) => {
    const tools: any[] = workflow.mcpTools || [];
    if (!workflow.hasMcp) return <span className="text-gray-400">—</span>;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700 cursor-help"
            aria-label="Flow is used by MCP tools"
          >
            <Bot className="h-3.5 w-3.5" />
            MCP
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-semibold">Used by MCP tools</p>
          <p>{tools.map((tool) => tool.name).join(", ")}</p>
        </TooltipContent>
      </Tooltip>
    );
  };

  const renderFormCell = (workflow: any) => {
    const forms: any[] = workflow.forms || [];
    if (!workflow.hasForm) return <span className="text-gray-400">—</span>;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className="inline-flex items-center gap-1 text-emerald-600 cursor-help"
            aria-label="Flow has a form configured"
          >
            <FileText className="h-4 w-4" />
            {forms.length > 1 && <span className="text-xs">{forms.length}</span>}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <div className="space-y-1">
            <p className="font-semibold">Form configured</p>
            {forms.map((form) => (
              <p key={form.id}>{form.description || `Form ${form.id}`}</p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  };

  const renderTable = (
    rows: any[],
    source: WorkflowSource,
    emptyMessage: string,
  ) => (
    <TooltipProvider delayDuration={150}>
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            ID
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Name
          </th>
          {source === "remote" && (
            <>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Schedule
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                MCP
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Form
              </th>
            </>
          )}
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {rows.length === 0 ? (
          <tr>
            <td colSpan={source === "remote" ? 6 : 3} className="px-6 py-6 text-center text-sm text-gray-500">
              {emptyMessage}
            </td>
          </tr>
        ) : (
          rows.map((workflow) => (
            <tr key={`${source}-${workflow.id}`}>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {workflow.id}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {renderNameCell(workflow, source)}
              </td>
              {source === "remote" && (
                <>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {renderScheduleCell(workflow)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {renderMcpCell(workflow)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {renderFormCell(workflow)}
                  </td>
                </>
              )}
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {renderRowActions(workflow, source)}
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
    </TooltipProvider>
  );


  return (
    <div className="container mx-auto space-y-6 p-6">
      <ToastContainer />
      <div className="space-y-3">
        <h1 className="text-4xl font-bold">Flows</h1>
        <DropdownMenu dir="ltr" modal={false}>
          <DropdownMenuTrigger asChild>
            <Button>
              <Settings className="h-4 w-4" />
              Actions
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start">
            <DropdownMenuLabel>Flows</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => router.push("/workflows/new")}>
                Create a Flow
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/install-custom-plugins")}>
                Install plugins
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportFlows}>Export flows</DropdownMenuItem>
              <DropdownMenuItem onClick={importFlows}>Import flows</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Remote</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setIsConfigureRemoteOpen(true)}>
                Configure remote
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsListScheduledFlowsOpen(true)}>
                Scheduled Flows
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsListFormsOpen(true)}>
                Flow forms
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>MCP</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => setIsListMcpsOpen(true)}>
                List MCPS
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsRegisterMcpServerOpen(true)}>
                Register MCP Server
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/mcp-groups")}>
                MCP Groups
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Tabs value={activeTab} onValueChange={changeTab}>
        <TabsList>
          <TabsTrigger value="local">Local Flows</TabsTrigger>
          <TabsTrigger value="remote">Remote Flows</TabsTrigger>
        </TabsList>
        <TabsContent value="local">
          {renderTable(workflows, "local", "No local flows yet.")}
        </TabsContent>
        <TabsContent value="remote">
          {remoteFlows.error !== REMOTE_NOT_CONFIGURED_ERROR && (
            <div className="flex items-center gap-2 py-3">
              <Input
                type="text"
                placeholder="Filter by name..."
                aria-label="Filter remote flows by name"
                className="max-w-sm"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
              />
              {nameFilter && (
                <Button size="sm" variant="outline" onClick={() => setNameFilter("")}>
                  Clear
                </Button>
              )}
            </div>
          )}
          {remoteFlows.error ? (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700 space-y-3">
              <p>{remoteFlows.error}</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setIsConfigureRemoteOpen(true)}>
                  Configure remote
                </Button>
                {remoteFlows.error !== REMOTE_NOT_CONFIGURED_ERROR && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => remoteFlows.fetchFlows(remoteFlows.page)}
                  >
                    Retry
                  </Button>
                )}
              </div>
            </div>
          ) : remoteFlows.isLoading ? (
            <p className="py-6 text-center text-sm text-gray-500">
              Loading remote flows...
            </p>
          ) : (
            <>
              {renderTable(
                remoteFlows.flows,
                "remote",
                remoteFlows.name
                  ? `No remote flows match "${remoteFlows.name}".`
                  : "No remote flows found.",
              )}
              <div className="flex items-center justify-end gap-3 py-4 text-sm">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={remoteFlows.page <= 1}
                  onClick={() => remoteFlows.fetchFlows(remoteFlows.page - 1)}
                >
                  Previous
                </Button>
                <span>
                  Page {remoteFlows.page} of {remoteFlows.totalPages} ({remoteFlows.total} total)
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={remoteFlows.page >= remoteFlows.totalPages}
                  onClick={() => remoteFlows.fetchFlows(remoteFlows.page + 1)}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convert to N8N</DialogTitle>
          </DialogHeader>
          <Textarea
            value={promptText}
            readOnly
            rows={20}
            style={{ height: "250px" }}
          />
          <DialogFooter>
            <Button onClick={copyPrompt}>Copy the prompt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isRunModalOpen}
        onOpenChange={setIsRunModalOpen}
      >
        <DialogContent className="min-w-6xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Run from Anywhere</DialogTitle>
          </DialogHeader>
          <div>
            <p className="font-bold">Follow these steps to run your flow remotely:</p>
            <ul>
              <li>Create an account on Render (render.com), select Free plan.</li>
              <li>Sign in, click button 'New', select Web service.</li>
              <li>Select option 'Existing Image', fill input with 'tiagorosadacosta123456/run-flow-request-remotly'.</li>
              <li>Click button Connect, Select free plan.</li>
              <li>Add environment variables: key(API_KEY), value(any value you want).</li>
              <li>Click button 'Deploy Web service'.</li>
              <li>Your endpoint will look like: https://your-app.onrender.com/run</li>
            </ul>
            <p className="font-bold">Use this curl command to execute the flow:</p>
            <Textarea
              value={remoteCurlCommand}
              readOnly
              rows={5}
            />
            <div className="mt-4 space-y-3">
              <div>
                <Label htmlFor="endpoint">Endpoint</Label>
                <Input
                  id="endpoint"
                  type="text"
                  placeholder="Enter your Render URL"
                  value={remoteEndpoint}
                  onChange={(e) => setRemoteEndpoint(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="api-key">API Key</Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="Enter your API key"
                  value={remoteApiKey}
                  onChange={(e) => setRemoteApiKey(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={copyCurlCommand}>Copy Curl Command</Button>
            <Button onClick={() => setIsRunModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isSaveModalOpen} onOpenChange={(open) => !open && resetSaveModal()}>
        <DialogContent className="min-w-6xl max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Save Flow Request</DialogTitle>
          </DialogHeader>
          {!savedWebhookId ? (
            <div className="space-y-4">
              <div className="mb-4">
                <p className="font-bold">Follow these steps to deploy your flow remotely:</p>
                <ul>
                  <li>Create an account on Render (render.com), select Free plan.</li>
                  <li>Sign in, click button 'New', select Web service.</li>
                  <li>Select option 'Existing Image', fill input with 'tiagorosadacosta123456/run-flow-request-remotly'.</li>
                  <li>Click button Connect, Select free plan.</li>
                  <li>Add environment variables: key(API_KEY), value(any value you want).</li>
                  <li>Add environment variables: key(DB_URL), value(postgresql URL connection).</li>
                  <li>Add environment variables: key(WEBHOOK_MODE), value(true to enable webhook feature).</li>


                  <li>Click button 'Deploy Web service'.</li>
                </ul>
              </div>
              <div>
                <Label htmlFor="save-api-url">API URL</Label>
                <Input
                  id="save-api-url"
                  type="text"
                  placeholder="Enter API base URL"
                  value={saveApiUrl}
                  onChange={(e) => setSaveApiUrl(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="save-api-key">API Key</Label>
                <Input
                  id="save-api-key"
                  type="password"
                  placeholder="Enter API key"
                  value={saveApiKey}
                  onChange={(e) => setSaveApiKey(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-green-600 font-semibold">Flow request saved successfully!</p>
              <p className="font-bold">Use this curl command to trigger the webhook:</p>
              <Textarea
                value={savedWebhookCurl}
                readOnly
                rows={3}
              />
            </div>
          )}
          <DialogFooter>
            {!savedWebhookId ? (
              <>
                <Button onClick={resetSaveModal} variant="outline">Cancel</Button>
                <Button onClick={saveFlowRequest} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </>
            ) : (
              <>
                <Button onClick={copySavedWebhookCurl}>Copy Curl Command</Button>
                <Button onClick={resetSaveModal}>Close</Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <FormBuilderModal
        isOpen={isFormBuilderOpen}
        onClose={() => {
          setIsFormBuilderOpen(false);
          setSelectedWorkflowForForm(null);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
        workflow={selectedWorkflowForForm}
        packages={pluginsFor(selectedWorkflowForForm)}
      />
      <ConfigureRemoteModal
        isOpen={isConfigureRemoteOpen}
        onClose={closeConfigureRemote}
      />
      <ListMcpsModal
        isOpen={isListMcpsOpen}
        onClose={() => {
          setIsListMcpsOpen(false);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
      />
      <CreateMcpToolModal
        isOpen={isCreateMcpOpen}
        onClose={() => {
          setIsCreateMcpOpen(false);
          setSelectedWorkflowForMcp(null);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
        workflow={selectedWorkflowForMcp}
        packages={pluginsFor(selectedWorkflowForMcp)}
        initialFlowRequestId={selectedWorkflowForMcp?.remoteId}
      />
      <ScheduleFlowModal
        isOpen={isScheduleFlowOpen}
        onClose={() => {
          setIsScheduleFlowOpen(false);
          setSelectedWorkflowForSchedule(null);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
        workflow={selectedWorkflowForSchedule}
        plugins={pluginsFor(selectedWorkflowForSchedule)}
      />
      <ListScheduledFlowsModal
        isOpen={isListScheduledFlowsOpen}
        onClose={() => {
          setIsListScheduledFlowsOpen(false);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
      />
      <ListFormsModal
        isOpen={isListFormsOpen}
        onClose={() => {
          setIsListFormsOpen(false);
          if (activeTab === "remote") fetchRemoteFlows(remoteFlows.page);
        }}
      />
      <FlowLogsHistoryModal
        isOpen={!!selectedFlowForLogs}
        onClose={() => setSelectedFlowForLogs(null)}
        flow={selectedFlowForLogs}
      />
      <RegisterMcpServerModal
        isOpen={isRegisterMcpServerOpen}
        onClose={() => setIsRegisterMcpServerOpen(false)}
      />
    </div>
  );
};

export default WorkflowsList;
