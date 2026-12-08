import { getDb } from "../db/knex.ts";
import { run } from "../utils/execute-flow.util.ts";
import { buildZodRawShape } from "../utils/build-zod-schema.util.ts";
import { getFlowRequestExecutionData } from "../utils/flow-request-data.util.ts";
import {
  connectMcpClient,
  disconnectMcpClient,
  type McpProxyConfig,
} from "../utils/mcp-proxy-client.util.ts";
import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import type { RegisteredTool } from "npm:@modelcontextprotocol/sdk/server/mcp.js";

// Tracks currently registered dynamic tools per MCP server. Group views use
// their own server instance, so registrations must never leak between views.
const dynamicToolsByServer = new WeakMap<
  McpServer,
  Map<string, RegisteredTool>
>();

function getDynamicTools(mcpServer: McpServer): Map<string, RegisteredTool> {
  let tools = dynamicToolsByServer.get(mcpServer);
  if (!tools) {
    tools = new Map<string, RegisteredTool>();
    dynamicToolsByServer.set(mcpServer, tools);
  }
  return tools;
}

export type SyncResult = {
  added: string[];
  updated: string[];
  removed: string[];
  skipped: Array<{ name: string; reason: string }>;
};

export async function syncMcpFlowTools(
  mcpServer: McpServer,
  createLoggedTool: (
    toolName: string,
    handler: (args: any) => Promise<any>,
  ) => (args: any) => Promise<any>,
  allowedToolNames?: ReadonlySet<string>,
): Promise<SyncResult> {
  const db = getDb();
  const rows = await db("mcp_flows").select("*");
  const dynamicTools = getDynamicTools(mcpServer);

  const result: SyncResult = { added: [], updated: [], removed: [], skipped: [] };
  const seenNames = new Set<string>();

  for (const row of rows) {
    const name = row.name as string;
    if (allowedToolNames && !allowedToolNames.has(name)) continue;
    seenNames.add(name);

    let shape: Record<string, any>;
    try {
      const schemaArray = Array.isArray(row.schema) ? row.schema : [];
      shape = buildZodRawShape(schemaArray);
    } catch (error: any) {
      result.skipped.push({ name, reason: error?.message || "invalid schema" });
      console.error(
        `[MCP-FLOWS] Skipping tool "${name}": ${error?.message}`,
      );
      continue;
    }

    const flowRequestId = row.flow_request_id as string | null;
    const description = row.description as string;
    const proxyConfig = row.config as McpProxyConfig & { tool_name: string } | null;

    let handler: (args: any) => Promise<any>;

    if (proxyConfig) {
      // ── Proxy branch: forward the call to the third-party MCP server ──────
      handler = createLoggedTool(name, async (body: Record<string, any>) => {
        let client;
        try {
          client = await connectMcpClient(proxyConfig);
          const result = await client.callTool({
            name: proxyConfig.tool_name,
            arguments: body ?? {},
          });
          return result;
        } catch (error: any) {
          console.error(`[MCP-PROXY] Tool "${name}" call failed:`, error);
          return {
            isError: true,
            content: [{
              type: "text",
              text: `Proxy call to "${name}" failed: ${error?.message ?? String(error)}`,
            }],
          };
        } finally {
          if (client) await disconnectMcpClient(client);
        }
      });
    } else {
      // ── Flow branch: run the local flow request ───────────────────────────
      handler = createLoggedTool(name, async (body: Record<string, any>) => {
        if (!flowRequestId) {
          return {
            isError: true,
            content: [{
              type: "text",
              text: `Tool "${name}" has no flow_request_id and no proxy config.`,
            }],
          };
        }

        const dbInner = getDb();
        const flowRequest = await dbInner("flow_requests")
          .where("id", flowRequestId)
          .first();

        if (!flowRequest) {
          return {
            isError: true,
            content: [{
              type: "text",
              text: `Flow request ${flowRequestId} not found for tool "${name}"!`,
            }],
          };
        }

        const flowData = await getFlowRequestExecutionData(flowRequest);
        try {
          const workflowEngine = await run(
            body || {},
            body || {},
            body || {},
            flowData.plugins,
            flowData.flow,
            flowRequestId,
            flowRequest.name ?? null,
          );

          return {
            content: [{
              type: "text",
              text: JSON.stringify(workflowEngine.getState().steps),
            }],
          };
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error));
          return {
            isError: true,
            content: [{ type: "text", text: err.message }],
          };
        }
      });
    }

    const existing = dynamicTools.get(name);
    if (existing) {
      try {
        existing.update({
          description,
          paramsSchema: shape,
          callback: handler,
        });
        result.updated.push(name);
      } catch (error: any) {
        result.skipped.push({
          name,
          reason: `update failed: ${error?.message}`,
        });
      }
    } else {
      try {
        const registered = mcpServer.tool(name, description, shape, handler);
        dynamicTools.set(name, registered);
        result.added.push(name);
      } catch (error: any) {
        result.skipped.push({
          name,
          reason: `register failed: ${error?.message}`,
        });
      }
    }
  }

  // Remove tools deleted from DB.
  for (const [name, handle] of dynamicTools) {
    if (!seenNames.has(name)) {
      try {
        handle.remove();
      } catch (error) {
        console.error(`[MCP-FLOWS] Failed to remove tool "${name}":`, error);
      }
      dynamicTools.delete(name);
      result.removed.push(name);
    }
  }

  try {
    mcpServer.sendToolListChanged();
  } catch {
    // Not connected yet (initial boot) — safe to ignore.
  }

  console.log(
    `[MCP-FLOWS] Sync done. added=${result.added.length} updated=${result.updated.length} removed=${result.removed.length} skipped=${result.skipped.length}`,
  );
  return result;
}
