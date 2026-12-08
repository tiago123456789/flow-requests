import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import { getDb } from "../db/knex.ts";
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
  _context: ToolContext,
) {
  return mcpServer.tool(
    "list_mcp_flows",
    "List registered MCP tools (flows and proxy entries) from the mcp_flows table. Optionally filter by server name or tool name using case-insensitive substring match.",
    {
      server_name: z.string().optional().describe(
        "Filter by server name (case-insensitive substring match). Only proxy tools imported from a registered MCP server have a server_name.",
      ),
      name: z.string().optional().describe(
        "Filter by tool name (case-insensitive substring match).",
      ),
    },
    createLoggedTool(
      "list_mcp_flows",
      async ({
        server_name,
        name,
      }: {
        server_name?: string;
        name?: string;
      }) => {
        try {
          const db = getDb();
          let query = db("mcp_flows")
            .select(
              "mcp_flows.id",
              "mcp_flows.name",
              "mcp_flows.description",
              "mcp_flows.server_name",
              "mcp_flows.flow_request_id",
              "mcp_flows.created_at",
              "mcp_flows.updated_at",
              "flow_requests.name as flow_name",
              db.raw(
                `CASE WHEN mcp_flows.config IS NOT NULL THEN 'proxy' ELSE 'flow' END as kind`,
              ),
            )
            .leftJoin(
              "flow_requests",
              "mcp_flows.flow_request_id",
              "flow_requests.id",
            )
            .orderBy("mcp_flows.created_at", "desc");

          if (server_name?.trim()) {
            query = query.whereILike(
              "mcp_flows.server_name",
              `%${server_name.trim()}%`,
            );
          }

          if (name?.trim()) {
            query = query.whereILike("mcp_flows.name", `%${name.trim()}%`);
          }

          const rows = await query;

          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify({ total: rows.length, tools: rows }),
            }],
          };
        } catch (error) {
          return errorResult(
            error instanceof Error ? error.message : "Failed to list MCP flows",
          );
        }
      },
    ),
  );
}
