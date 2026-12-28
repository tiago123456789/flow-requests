import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import {
  duplicateMcpGroup,
  McpGroupError,
} from "../utils/mcp-groups.util.ts";
import type { ToolContext } from "./types.ts";

function errorResult(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

export default function (
  mcpServer: McpServer,
  createLoggedTool: any,
  context: ToolContext,
) {
  return mcpServer.tool(
    "duplicate_mcp_group",
    "Duplicate an MCP group: creates a new group with the same tools and a new mg_ JWT API key. Requires admin API key.",
    {
      mcpGroupId: z.string().uuid().describe(
        "UUID of the MCP group to duplicate",
      ),
      name: z.string().min(1).describe("Name of the new MCP group"),
    },
    createLoggedTool(
      "duplicate_mcp_group",
      async ({ mcpGroupId, name }: { mcpGroupId: string; name: string }) => {
        if (context.allowedTools !== null) {
          return errorResult("Admin API key required");
        }

        try {
          const result = await duplicateMcpGroup(mcpGroupId, { name });
          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify(result),
            }],
          };
        } catch (error) {
          if (error instanceof McpGroupError) {
            return errorResult(error.message);
          }
          return errorResult(
            error instanceof Error
              ? error.message
              : "Failed to duplicate the MCP group",
          );
        }
      },
    ),
  );
}
