import type { PluginDefinition } from "./action-plugin";

export const definition: PluginDefinition = {
  name: "McpClientPlugin",
  description: "List and call tools, resources and prompts on a remote MCP server.",
  aiDescription: "List and call tools, resources and prompts on a remote MCP server. Select an action, then fill in the settings that belong to it.",
  defaultAction: "callTool",
  connection: ["serverUrl", "bearerToken", "headers"],
  requiredConnection: ["serverUrl"],
  fields: {
    serverUrl: {
      label: "Server URL",
      info: "Streamable HTTP address of the MCP server, usually ending in /mcp.",
    },
    bearerToken: {
      label: "Bearer token",
      info: "Token sent as a Bearer authorization header.",
      secret: true,
    },
    headers: {
      label: "Headers (JSON)",
      info: "Extra headers, such as {\"X-API-Key\":\"...\"}.",
      kind: "json",
    },
    timeout: {
      label: "Timeout",
      info: "Maximum wait in milliseconds.",
      kind: "number",
      default: "60000",
    },
    toolName: { label: "Tool name", info: "Name of the tool." },
    toolArguments: {
      label: "Arguments (JSON)",
      info: "Arguments of the tool.",
      kind: "json",
      default: "{}",
    },
    resourceUri: { label: "Resource URI", info: "URI of the resource." },
    promptName: { label: "Prompt name", info: "Name of the prompt." },
    promptArguments: {
      label: "Arguments (JSON)",
      info: "Arguments of the prompt.",
      kind: "json",
      default: "{}",
    },
  },
  actions: {
    listTools: { label: "List tools", fields: ["timeout"] },
    callTool: {
      label: "Call tool",
      fields: ["toolName", "toolArguments", "timeout"],
      required: ["toolName"],
    },
    listResources: { label: "List resources", fields: ["timeout"] },
    listResourceTemplates: { label: "List resource templates", fields: ["timeout"] },
    readResource: {
      label: "Read resource",
      fields: ["resourceUri", "timeout"],
      required: ["resourceUri"],
    },
    listPrompts: { label: "List prompts", fields: ["timeout"] },
    getPrompt: {
      label: "Get prompt",
      fields: ["promptName", "promptArguments", "timeout"],
      required: ["promptName"],
    },
  },
};
