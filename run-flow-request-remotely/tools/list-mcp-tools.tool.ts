import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import { listAvailableMcpTools } from "../utils/mcp-groups.util.ts";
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
    "list_mcp_tools",
    "List available MCP tools (built-in and dynamic) with optional filters by server name or tool name. Requires admin API key.",
    {
      server_name: z.string().optional().describe(
        "Filter by server name (case-insensitive substring match). Only dynamic tools imported from a registered MCP server have a server_name.",
      ),
      name: z.string().optional().describe(
        "Filter by tool name (case-insensitive substring match).",
      ),
    },
    createLoggedTool(
      "list_mcp_tools",
      async (
        { server_name, name }: { server_name?: string; name?: string },
      ) => {
        if (context.allowedTools !== null) {
          return errorResult("Admin API key required");
        }

        try {
          let tools = await listAvailableMcpTools();

          if (server_name?.trim()) {
            const needle = server_name.trim().toLowerCase();
            tools = tools.filter((tool) =>
              tool.server_name?.toLowerCase().includes(needle)
            );
          }

          if (name?.trim()) {
            const needle = name.trim().toLowerCase();
            tools = tools.filter((tool) =>
              tool.name.toLowerCase().includes(needle)
            );
          }

          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify({ total: tools.length, tools }),
            }],
          };
        } catch (error) {
          return errorResult(
            error instanceof Error ? error.message : "Failed to list MCP tools",
          );
        }
      },
    ),
  );
}
