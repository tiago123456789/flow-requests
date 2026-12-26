import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import { listCredentialNames } from "../utils/credentials.util.ts";

export default function (mcpServer: McpServer, createLoggedTool: any) {
  return mcpServer.tool(
    "list_credentials",
    "List the names and descriptions of the saved credentials (never their values). Use one in any flow setting as $credential.KEY_NAME, for example \"Bearer $credential.OPENAI_TOKEN\", or inside an expression as {{$credential.KEY_NAME}}. The value is resolved when the flow runs remotely. If a credential is missing, ask the user to create it in the Credentials page.",
    createLoggedTool("list_credentials", async () => {
      const credentials = await listCredentialNames();
      return {
        content: [{
          type: "text" as const,
          text: JSON.stringify(
            credentials.map(({ key, description }) => ({
              key,
              description,
              reference: `$credential.${key}`,
            })),
          ),
        }],
      };
    }),
  );
}
