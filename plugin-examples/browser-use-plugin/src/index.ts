import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "BrowserUsePlugin",
  description: "Let an AI agent complete tasks in a cloud browser with Browser Use.",
  aiDescription: "Let an AI agent complete tasks in a cloud browser with Browser Use. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.browser-use.com/api/v2",
  headers: {
    "X-Browser-Use-API-Key": "{apiKey}",
  },
  defaultAction: "runTask",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: {
      label: "API key",
      info: "Browser Use Cloud API key, starting with bu_.",
      secret: true,
    },
    task: { label: "Task", info: "What the agent should do.", kind: "textarea" },
    startUrl: { label: "Start URL", info: "Page to open first." },
    maxSteps: { label: "Max steps", info: "Maximum number of steps.", kind: "number" },
    llm: { label: "Model", info: "Model that drives the agent." },
    structuredOutput: { label: "Output schema", info: "JSON Schema, as text, of the result.", kind: "code" },
    allowedDomains: { label: "Allowed domains", info: "Only domains the agent may visit.", kind: "list" },
    sessionId: { label: "Session ID", info: "ID of the browser session." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    browserTaskId: { label: "Browser task ID", info: "ID of the task." },
    taskChange: {
      label: "Task change",
      info: "What to do with the task.",
      kind: "select",
      options: ["stop", "stop_task_and_session"],
    },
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
    runTask: {
      label: "Start task",
      method: "POST",
      path: "/tasks",
      body: {
        task: "task",
        startUrl: "startUrl",
        maxSteps: "maxSteps",
        llm: "llm",
        structuredOutput: "structuredOutput",
        allowedDomains: "allowedDomains",
        sessionId: "sessionId",
      },
      fields: [
        "task",
        "startUrl",
        "maxSteps",
        "llm",
        "structuredOutput",
        "allowedDomains",
        "sessionId",
        "additionalFields",
      ],
      required: ["task"],
    },
    getTask: {
      label: "Get task",
      method: "GET",
      path: "/tasks/{browserTaskId}",
      fields: ["browserTaskId"],
      required: ["browserTaskId"],
    },
    getTaskStatus: {
      label: "Get task status",
      method: "GET",
      path: "/tasks/{browserTaskId}/status",
      fields: ["browserTaskId"],
      required: ["browserTaskId"],
    },
    stopTask: {
      label: "Stop task",
      method: "PATCH",
      path: "/tasks/{browserTaskId}",
      body: { action: "taskChange" },
      fields: ["browserTaskId", "taskChange"],
      required: ["browserTaskId", "taskChange"],
    },
    listTasks: { label: "List tasks", method: "GET", path: "/tasks", fields: ["additionalFields"] },
    listSessions: {
      label: "List sessions",
      method: "GET",
      path: "/sessions",
      fields: ["additionalFields"],
    },
    stopSession: {
      label: "Stop session",
      method: "PATCH",
      path: "/sessions/{sessionId}",
      constants: { action: "stop" },
      fields: ["sessionId"],
      required: ["sessionId"],
    },
    getAccount: { label: "Get account", method: "GET", path: "/billing/account", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class BrowserUsePlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default BrowserUsePlugin;
