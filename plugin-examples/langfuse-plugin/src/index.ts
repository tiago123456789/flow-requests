import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "LangfusePlugin",
  description: "Fetch managed prompts and read or score LLM traces in Langfuse.",
  aiDescription: "Fetch managed prompts and read or score LLM traces in Langfuse. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}/api/public",
  basicAuth: ["publicKey", "secretKey"],
  defaultAction: "getPrompt",
  connection: ["baseUrl", "publicKey", "secretKey"],
  requiredConnection: ["baseUrl", "publicKey", "secretKey"],
  fields: {
    baseUrl: {
      label: "Host",
      info: "Langfuse host. Use https://us.cloud.langfuse.com for the US region.",
      default: "https://cloud.langfuse.com",
    },
    publicKey: { label: "Public key", info: "Public key, starting with pk-lf-." },
    secretKey: { label: "Secret key", info: "Secret key, starting with sk-lf-.", secret: true },
    promptName: { label: "Prompt name", info: "Name of the prompt." },
    promptVersion: { label: "Prompt version", info: "Version number.", kind: "number" },
    promptLabel: { label: "Prompt label", info: "Label of the version, such as production." },
    page: { label: "Page", info: "Page number to return.", kind: "number" },
    limit: { label: "Limit", info: "Maximum number of results to return.", kind: "number" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    promptText: { label: "Prompt text", info: "Text of the prompt.", kind: "textarea" },
    labels: { label: "Labels", info: "Labels for the new version.", kind: "list" },
    traceId: { label: "Trace ID", info: "ID of the trace." },
    cursor: { label: "Cursor", info: "Pagination cursor returned by the previous page." },
    scoreName: { label: "Score name", info: "Name of the score." },
    scoreValue: { label: "Score value", info: "Value of the score.", kind: "number" },
    comment: { label: "Comment", info: "Comment about the score." },
    datasetName: { label: "Dataset name", info: "Name of the dataset." },
    itemInput: { label: "Input (JSON)", info: "Input of the dataset item.", kind: "json" },
    expectedOutput: {
      label: "Expected output (JSON)",
      info: "Expected output of the dataset item.",
      kind: "json",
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
    getPrompt: {
      label: "Get prompt",
      method: "GET",
      path: "/v2/prompts/{promptName}",
      query: { version: "promptVersion", label: "promptLabel" },
      fields: ["promptName", "promptVersion", "promptLabel"],
      required: ["promptName"],
    },
    listPrompts: {
      label: "List prompts",
      method: "GET",
      path: "/v2/prompts",
      query: { page: "page", limit: "limit" },
      fields: ["page", "limit", "additionalFields"],
    },
    createPrompt: {
      label: "Create prompt version",
      method: "POST",
      path: "/v2/prompts",
      body: { name: "promptName", prompt: "promptText", labels: "labels" },
      constants: { type: "text" },
      fields: ["promptName", "promptText", "labels", "additionalFields"],
      required: ["promptName", "promptText"],
    },
    listObservations: {
      label: "List trace observations",
      method: "GET",
      path: "/v2/observations",
      query: { traceId: "traceId", limit: "limit", cursor: "cursor" },
      fields: ["traceId", "limit", "cursor", "additionalFields"],
    },
    createScore: {
      label: "Score trace",
      method: "POST",
      path: "/scores",
      body: { traceId: "traceId", name: "scoreName", value: "scoreValue", comment: "comment" },
      fields: ["traceId", "scoreName", "scoreValue", "comment", "additionalFields"],
      required: ["traceId", "scoreName", "scoreValue"],
    },
    listDatasets: {
      label: "List datasets",
      method: "GET",
      path: "/v2/datasets",
      query: { page: "page", limit: "limit" },
      fields: ["page", "limit", "additionalFields"],
    },
    createDatasetItem: {
      label: "Add dataset item",
      method: "POST",
      path: "/dataset-items",
      body: { datasetName: "datasetName", input: "itemInput", expectedOutput: "expectedOutput" },
      fields: ["datasetName", "itemInput", "expectedOutput", "additionalFields"],
      required: ["datasetName", "itemInput"],
    },
    listProjects: { label: "Get project", method: "GET", path: "/projects", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class LangfusePlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default LangfusePlugin;
