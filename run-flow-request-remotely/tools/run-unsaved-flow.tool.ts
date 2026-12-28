import { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import { compileCanvas } from "../utils/compile-canvas.util.ts";
import { run } from "../utils/execute-flow.util.ts";
import type { LogEntry } from "../utils/flow-logs.util.ts";

const flowSchema = z.object({
  name: z.string().optional(),
  envData: z.array(z.object({ key: z.string(), value: z.any() }).passthrough())
    .optional(),
  originalWorkflow: z.object({
    nodes: z.array(
      z.object({
        id: z.string(),
        type: z.string(),
        data: z.record(z.string(), z.any()).optional(),
      }).passthrough(),
    ).min(1),
    edges: z.array(
      z.object({ source: z.string(), target: z.string() }).passthrough(),
    ),
  }).passthrough(),
  plugins: z.array(
    z.object({ url: z.string(), libraryName: z.string() }).passthrough(),
  ).optional().describe("Plugins required by the flow's custom nodes"),
}).passthrough();

type Flow = z.infer<typeof flowSchema>;

export default function (mcpServer: McpServer, createLoggedTool: any) {
  return mcpServer.tool(
    "run_unsaved_flow",
    "Run a flow from its JSON without saving it, and return the flow and the logs of each step to check whether it worked. The flow really runs: its HTTP requests and other side effects are executed.",
    {
      flow: flowSchema.describe(
        "Flow JSON as copied from the flow builder: name, envData, originalWorkflow { nodes, edges } and optional plugins",
      ),
      body: z.record(z.string(), z.any()).optional().describe(
        "JSON request body, to simulate the flow being triggered by an HTTP request. Flow expressions read it as {{this.state.request.body.<field>}}",
      ),
    },
    createLoggedTool(
      "run_unsaved_flow",
      async (
        { flow, body = {} }: { flow: Flow; body?: Record<string, any> },
      ) => {
        let logs: LogEntry[] = [];
        let errorMessage: string | undefined;

        try {
          const nodes = compileCanvas(flow.originalWorkflow);
          await run(
            body,
            body,
            body,
            flow.plugins ?? [],
            { data: { nodes, envData: flow.envData ?? [] } },
            null,
            null,
            (flowLogs) => {
              logs = flowLogs;
            },
          );
        } catch (error) {
          errorMessage = error instanceof Error ? error.message : String(error);
        }

        // The engine records node errors in the step output instead of throwing.
        const failedSteps = logs
          .filter((log) => log.output?.error)
          .map((log) => log.step);
        const success = !errorMessage && failedSteps.length === 0;

        return {
          isError: !success,
          content: [{
            type: "text",
            text: JSON.stringify({
              success,
              error: errorMessage,
              failedSteps,
              flow,
              logs,
            }),
          }],
        };
      },
    ),
  );
}
