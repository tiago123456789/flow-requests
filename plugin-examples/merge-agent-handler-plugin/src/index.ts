import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "MergeAgentHandlerPlugin",
  description: "Find and run third-party tools for registered users with Merge Agent Handler.",
  aiDescription: "Find and run third-party tools for registered users with Merge Agent Handler. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://ah-api.merge.dev/api/v1",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  failures: [{
  path: "error.message",
}],
  defaultAction: "runTool",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Merge Agent Handler API key.", secret: true },
    toolPackId: { label: "Tool pack ID", info: "ID of the tool pack." },
    registeredUserId: { label: "Registered user ID", info: "ID of the registered user." },
    intent: { label: "Intent", info: "What you want to do, in plain language." },
    limit: { label: "Limit", info: "Maximum number of results to return.", kind: "number" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    toolName: { label: "Tool name", info: "Name of the tool, as returned by Search tools." },
    toolArguments: {
      label: "Arguments (JSON)",
      info: "Arguments of the tool.",
      kind: "json",
      default: "{}",
    },
    originUserId: { label: "Origin user ID", info: "Your own ID for the user." },
    originUserName: { label: "Origin user name", info: "Name of the user." },
    userType: {
      label: "User type",
      info: "Type of user.",
      kind: "select",
      options: ["HUMAN", "SYSTEM"],
      default: "HUMAN",
    },
    connector: { label: "Connector", info: "Connector slug, such as jira." },
    requestMethod: {
      label: "Request method",
      info: "HTTP method for the custom request.",
      kind: "select",
      options: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      default: "GET",
    },
    requestPath: {
      label: "Request path",
      info: "Path on the service, starting with a slash, such as /v1/items.",
    },
    requestQuery: {
      label: "Query (JSON)",
      info: "Optional JSON object of query parameters.",
      kind: "json",
    },
    requestBody: {
      label: "Body (JSON)",
      info: "Optional JSON body. Ignored for GET requests.",
      kind: "json",
    },
  },
  actions: {
    searchTools: {
      label: "Search tools",
      method: "POST",
      path: "/tool-packs/{toolPackId}/registered-users/{registeredUserId}/search",
      body: { intent: "intent", max_results: "limit" },
      fields: ["toolPackId", "registeredUserId", "intent", "limit", "additionalFields"],
      required: ["toolPackId", "registeredUserId", "intent"],
    },
    runTool: {
      label: "Run tool",
      method: "POST",
      path: "/tool-packs/{toolPackId}/registered-users/{registeredUserId}/mcp",
      body: { "params.name": "toolName", "params.arguments": "toolArguments" },
      constants: { jsonrpc: "2.0", id: 1, method: "tools/call" },
      fields: ["toolPackId", "registeredUserId", "toolName", "toolArguments"],
      required: ["toolPackId", "registeredUserId", "toolName"],
    },
    listTools: {
      label: "List tools",
      method: "POST",
      path: "/tool-packs/{toolPackId}/registered-users/{registeredUserId}/mcp",
      constants: { jsonrpc: "2.0", id: 1, method: "tools/list" },
      fields: ["toolPackId", "registeredUserId"],
      required: ["toolPackId", "registeredUserId"],
    },
    listToolPacks: {
      label: "List tool packs",
      method: "GET",
      path: "/tool-packs/",
      fields: ["additionalFields"],
    },
    getToolPack: {
      label: "Get tool pack",
      method: "GET",
      path: "/tool-packs/{toolPackId}/",
      fields: ["toolPackId"],
      required: ["toolPackId"],
    },
    listUsers: {
      label: "List registered users",
      method: "GET",
      path: "/registered-users",
      fields: ["additionalFields"],
    },
    createUser: {
      label: "Create registered user",
      method: "POST",
      path: "/registered-users",
      body: {
        origin_user_id: "originUserId",
        origin_user_name: "originUserName",
        user_type: "userType",
      },
      fields: ["originUserId", "originUserName", "userType", "additionalFields"],
      required: ["originUserId", "originUserName"],
    },
    getUser: {
      label: "Get registered user",
      method: "GET",
      path: "/registered-users/{registeredUserId}",
      fields: ["registeredUserId"],
      required: ["registeredUserId"],
    },
    deleteUser: {
      label: "Delete registered user",
      method: "DELETE",
      path: "/registered-users/{registeredUserId}",
      fields: ["registeredUserId"],
      required: ["registeredUserId"],
    },
    createLinkToken: {
      label: "Create link token",
      method: "POST",
      path: "/registered-users/{registeredUserId}/link-token",
      body: { connector: "connector" },
      fields: ["registeredUserId", "connector", "additionalFields"],
      required: ["registeredUserId"],
    },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class MergeAgentHandlerPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default MergeAgentHandlerPlugin;
