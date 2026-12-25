import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ReduckPlugin",
  description: "Run Reduck browser scripts on a cloud browser or on your own paired browser.",
  aiDescription: "Run Reduck browser scripts on a cloud browser or on your own paired browser. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://reduck.ai",
  headers: {
    "X-API-Key": "{apiKey}",
  },
  defaultAction: "runScripts",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "Reduck API key.", secret: true },
    scripts: {
      label: "Scripts (JSON)",
      info: "JSON array such as [{\"handle\":\"reduck\",\"host\":\"search.brave.com\",\"slug\":\"search\",\"args\":{\"query\":\"n8n\"}}].",
      kind: "json",
    },
    browser: {
      label: "Browser",
      info: "Where the script runs.",
      kind: "select",
      options: ["cloud", "device"],
      default: "cloud",
    },
    deviceId: { label: "Device ID", info: "ID of your paired browser. Only for device runs." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    batchId: { label: "Batch ID", info: "Batch ID returned by Run scripts." },
    handle: { label: "Handle", info: "Owner of the scripts, such as reduck." },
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
    runScripts: {
      label: "Run scripts",
      method: "POST",
      path: "/api/runs",
      body: { scripts: "scripts", browser: "browser", device_id: "deviceId" },
      fields: ["scripts", "browser", "deviceId", "additionalFields"],
      required: ["scripts"],
    },
    getRuns: {
      label: "Get runs of a batch",
      method: "GET",
      path: "/api/runs",
      query: { batch_id: "batchId" },
      fields: ["batchId", "additionalFields"],
      required: ["batchId"],
    },
    listScripts: {
      label: "List scripts of an owner",
      method: "GET",
      path: "/api/scripts/{handle}",
      fields: ["handle", "additionalFields"],
      required: ["handle"],
    },
    listDevices: { label: "List paired browsers", method: "GET", path: "/api/devices", fields: [] },
    getMe: { label: "Get my account", method: "GET", path: "/api/me", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class ReduckPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ReduckPlugin;
