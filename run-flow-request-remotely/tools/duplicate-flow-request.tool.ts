import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import {
  duplicateFlowRequest,
  FlowRequestNameConflictError,
} from "../utils/flow-request-mutations.util.ts";

function errorResult(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

export default function (mcpServer: McpServer, createLoggedTool: any) {
  return mcpServer.tool(
    "duplicate_flow_request",
    "Duplicate a flow request: creates a new flow request with the same flow, plugins, description and input schema under a new name. Schedules, forms and MCP tools are not copied.",
    {
      flowId: z.string().uuid().describe("ID of the flow request to duplicate"),
      name: z.string().trim().min(1).describe(
        "Name of the new flow request (must not be used by another flow request)",
      ),
    },
    createLoggedTool(
      "duplicate_flow_request",
      async ({ flowId, name }: { flowId: string; name: string }) => {
        try {
          const duplicated = await duplicateFlowRequest(flowId, name);
          if (!duplicated) {
            return errorResult(`Flow request ${flowId} not found`);
          }
          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify(duplicated),
            }],
          };
        } catch (error) {
          if (error instanceof FlowRequestNameConflictError) {
            return errorResult(error.message);
          }
          return errorResult(
            error instanceof Error
              ? error.message
              : "Failed to duplicate the flow request",
          );
        }
      },
    ),
  );
}
