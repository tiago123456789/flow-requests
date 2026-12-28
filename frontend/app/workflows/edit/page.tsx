"use client";

import FlowBuilder from "@/components/flow-builder";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useState } from "react";
import useWorkflow from "@/hooks/useWorkflow";
import { fetchRemoteFlow, mergePlugins } from "@/hooks/useRemoteFlows";
import * as pluginRepository from "@/repositories/plugins.repository";
import { rebuildCanvas } from "@/utils/rebuild-canvas.util";

async function loadRemoteFlow(id: string) {
  const [flow, localPlugins] = await Promise.all([
    fetchRemoteFlow(id),
    pluginRepository.getAll(),
  ]);
  const originalWorkflow =
    flow.data.originalWorkflow ?? rebuildCanvas(flow.data.nodes);
  if (!originalWorkflow) {
    throw new Error(
      "This flow can't be edited visually: it was saved without canvas data and its steps can't be converted without losing information.",
    );
  }
  return {
    workflow: { ...flow.data, originalWorkflow },
    plugins: mergePlugins(flow.plugins, localPlugins),
  };
}

export default function Home() {
  const { workflow, getWorkflowById } = useWorkflow();
  const [workflowId, setWorkflowId] = useState<string | null>(null);
  // Unknown until the query string is read; mounting the editor before that
  // would load the local plugins ahead of the remote flow's own versions.
  const [mode, setMode] = useState<"local" | "remote" | null>(null);
  const isRemoteEdition = mode === "remote";
  const [remoteFlow, setRemoteFlow] = useState<{
    workflow: any;
    plugins: any[];
  } | null>(null);
  const [remoteError, setRemoteError] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("id");
    if (!id || urlParams.get("editionModeRemotely") !== "true") {
      setMode("local");
      if (!id) return;
      setWorkflowId(id);
      getWorkflowById(id);
      return;
    }

    let isActive = true;
    setMode("remote");
    setWorkflowId(id);
    loadRemoteFlow(id)
      .then((result) => isActive && setRemoteFlow(result))
      .catch((error) => isActive && setRemoteError(error.message));
    return () => {
      isActive = false;
    };
  }, []);

  const renderEditor = () => {
    if (!mode) return null;
    if (!isRemoteEdition) {
      return (
        <FlowBuilder
          worlflowToEditId={workflowId}
          flowName={workflow?.name}
          workflowToEdit={workflow}
        />
      );
    }
    if (remoteError) {
      return (
        <div className="m-6 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to open remote flow: {remoteError}
        </div>
      );
    }
    if (!remoteFlow) {
      return (
        <p className="py-6 text-center text-sm text-gray-500">
          Loading remote flow...
        </p>
      );
    }
    return (
      <FlowBuilder
        isRemoteEdition
        plugins={remoteFlow.plugins}
        worlflowToEditId={workflowId}
        flowName={remoteFlow.workflow.name}
        workflowToEdit={remoteFlow.workflow}
      />
    );
  };

  return (
    <main className="flex min-h-screen flex-col">
      <div className="flex h-16 items-center border-b px-4">
        <h1 className="text-xl font-bold">Flow Request Builder</h1>
        {isRemoteEdition && (
          <span className="ml-3 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
            Editing remote flow
          </span>
        )}
        <Link
          className="ml-auto"
          href={isRemoteEdition ? "/workflows/list?tab=remote" : "/workflows/list"}
        >
          <Button>Go to Flows</Button>
        </Link>
      </div>
      <div className="flex-1">{renderEditor()}</div>
    </main>
  );
}
