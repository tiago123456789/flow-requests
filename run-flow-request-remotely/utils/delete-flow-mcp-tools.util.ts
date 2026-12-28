import { getDb } from "../db/knex.ts";
import { McpGroupError } from "./mcp-groups.util.ts";

export const MCP_TOOL_IN_USE_ERROR =
  "There is one or more MCP groups using the tool";

/**
 * Removes every MCP tool (mcp_flows row) linked to a flow request.
 * Refuses with a 409 McpGroupError when any of those tools is still
 * assigned to an MCP group, in which case nothing is deleted.
 * Returns null when the flow request does not exist.
 */
export async function deleteFlowMcpTools(
  flowRequestId: string,
): Promise<{ mcpToolsDeleted: number } | null> {
  return await getDb().transaction(async (trx) => {
    const flowRequest = await trx("flow_requests")
      .where("id", flowRequestId)
      .forUpdate()
      .first();
    if (!flowRequest) return null;

    const toolNames: string[] = await trx("mcp_flows")
      .where("flow_request_id", flowRequestId)
      .pluck("name");
    if (toolNames.length === 0) return { mcpToolsDeleted: 0 };

    const usedByGroup = await trx("mcp_group_tools")
      .whereIn("tool_name", toolNames)
      .first();
    if (usedByGroup) throw new McpGroupError(409, MCP_TOOL_IN_USE_ERROR);

    const mcpToolsDeleted = await trx("mcp_flows")
      .where("flow_request_id", flowRequestId)
      .del();
    return { mcpToolsDeleted };
  });
}
