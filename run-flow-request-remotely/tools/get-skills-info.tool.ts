import type { McpServer } from "npm:@modelcontextprotocol/sdk/server/mcp.js";
import type { CreateLoggedTool, ToolContext } from "./types.ts";

// Raw links return the Markdown itself; github.com/.../blob links return HTML.
const SKILLS_BASE_URL =
  "https://raw.githubusercontent.com/tiago123456789/flow-requests/master/skills";

const SKILLS = [
  {
    name: "create-new-flow-flow-requests",
    description:
      "Generate valid flow JSON: nodes, expressions, plugins and composition patterns.",
    url: `${SKILLS_BASE_URL}/create-new-flow-flow-requests.md`,
  },
  {
    name: "create-form-trigger-flow-flow-requests",
    description:
      "Create or change a form whose submission runs a flow in the browser.",
    url: `${SKILLS_BASE_URL}/create-form-trigger-flow-flow-requests.md`,
  },
  {
    name: "create-custom-plugin-flow-request",
    description: "Build, test and publish a custom plugin (node).",
    url: `${SKILLS_BASE_URL}/create-custom-plugin-flow-request.md`,
  },
  {
    name: "run-flow-request-remotely-locally",
    description:
      "Start the remote runner locally with Docker Compose and connect the frontend to it.",
    url: `${SKILLS_BASE_URL}/run-flow-request-remotely-locally.md`,
  },
];

const SKILLS_TEXT = [
  "Flow Requests skills. Pick the one that matches the task, download its link (Markdown) and follow it.",
  "",
  ...SKILLS.map(({ name, description, url }) =>
    `- ${name}: ${description}\n  Download: ${url}`
  ),
].join("\n");

export default function (
  mcpServer: McpServer,
  createLoggedTool: CreateLoggedTool,
  _context: ToolContext,
) {
  return mcpServer.tool(
    "get_skills_info",
    "Get the available Flow Requests skills (guides for AI agents): what each one does and the remote link to download it. Use this tool any time you need skills info, and before creating flows, forms or custom plugins, or running the remote runner locally. Then download the matching skill and follow it.",
    {},
    createLoggedTool("get_skills_info", () =>
      Promise.resolve({
        content: [{ type: "text" as const, text: SKILLS_TEXT }],
      })),
  );
}
