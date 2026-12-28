import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import z from "npm:zod";
import {
  importToolsFromServer,
  validateMcpProxyConfig,
  type McpProxyConfig,
} from "../utils/mcp-proxy-client.util.ts";
import { syncMcpFlowTools } from "./mcp-flows-registry.ts";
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
    "register_mcp_server",
    "Connect to a third-party MCP server and import its tools as proxy entries in the local mcp_flows table. Supports HTTP, stdio, and OpenAPI transports. Requires admin API key.",
    {
      server_name: z.string().min(1).max(255).describe(
        "Label for the server. Appears next to its tools in MCP group pickers.",
      ),
      transport: z.enum(["http", "stdio", "open-api"]).describe(
        'Transport type: "http" for Streamable HTTP, "stdio" for subprocess, "open-api" for an OpenAPI/Swagger spec URL.',
      ),
      url: z.string().optional().describe(
        "Required for HTTP and open-api transports. For HTTP: the MCP server endpoint URL. For open-api: the OpenAPI/Swagger spec URL.",
      ),
      headers: z.record(z.string()).optional().describe(
        "Optional HTTP headers, e.g. { \"Authorization\": \"Bearer token\" }. Applies to HTTP and open-api transports.",
      ),
      command: z.string().optional().describe(
        "Required for stdio transport. Executable to run, e.g. \"npx\".",
      ),
      args: z.array(z.string()).optional().describe(
        "Arguments passed to the command, e.g. [\"-y\", \"@some/mcp-server\"].",
      ),
      env: z.record(z.string()).optional().describe(
        "Environment variables injected into the subprocess.",
      ),
    },
    createLoggedTool(
      "register_mcp_server",
      async ({
        server_name,
        transport,
        url,
        headers,
        command,
        args,
        env,
      }: {
        server_name: string;
        transport: "http" | "stdio" | "open-api";
        url?: string;
        headers?: Record<string, string>;
        command?: string;
        args?: string[];
        env?: Record<string, string>;
      }) => {
        if (context.allowedTools !== null) {
          return errorResult("Admin API key required");
        }

        let config: McpProxyConfig;
        if (transport === "http") {
          if (!url?.trim()) {
            return errorResult("url is required for HTTP transport");
          }
          config = {
            type: "http",
            url: url.trim(),
            ...(headers && Object.keys(headers).length > 0 && { headers }),
          };
        } else if (transport === "open-api") {
          if (!url?.trim()) {
            return errorResult("url is required for open-api transport");
          }
          config = {
            type: "stdio",
            command: "npx",
            args: [
              "-y",
              "@tyk-technologies/api-to-mcp@latest",
              "--spec",
              url.trim(),
              ...(headers && Object.keys(headers).length > 0
                ? [`--headers=${JSON.stringify(headers)}`]
                : []),
            ],
          };
        } else {
          if (!command?.trim()) {
            return errorResult("command is required for stdio transport");
          }
          config = {
            type: "stdio",
            command: command.trim(),
            ...(args && args.length > 0 && { args }),
            ...(env && Object.keys(env).length > 0 && { env }),
          };
        }

        const configError = validateMcpProxyConfig(config);
        if (configError) return errorResult(configError);

        try {
          const result = await importToolsFromServer(config, server_name.trim());
          if (result.imported === 0) {
            return errorResult("No tools found");
          }
          await syncMcpFlowTools(mcpServer, createLoggedTool);
          return {
            content: [{
              type: "text" as const,
              text: JSON.stringify({
                imported: result.imported,
                tools: result.tools,
                server_name: server_name.trim(),
              }),
            }],
          };
        } catch (error) {
          return errorResult(
            error instanceof Error
              ? error.message
              : "Failed to connect or import tools from the MCP server",
          );
        }
      },
    ),
  );
}
