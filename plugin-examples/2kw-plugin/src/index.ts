import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "TwoKwPlugin",
  description: "Run 2kw.ai agents, extract structured data, convert documents and transcribe audio.",
  aiDescription: "Run 2kw.ai agents, extract structured data, convert documents and transcribe audio. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "extract",
  connection: ["baseUrl", "apiKey"],
  requiredConnection: ["baseUrl", "apiKey"],
  fields: {
    baseUrl: { label: "API URL", info: "2kw.ai API URL.", default: "https://api.2kw.ai" },
    apiKey: { label: "API key", info: "2kw.ai API key.", secret: true },
    schemaId: { label: "Schema ID", info: "ID of the extraction schema." },
    model: { label: "Model", info: "Model identifier." },
    inputText: { label: "Input text", info: "Text to extract data from.", kind: "textarea" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    extractionId: { label: "Extraction ID", info: "ID of the extraction." },
    agentModel: { label: "Agent model", info: "Agent, such as agent/invoice-helper@production." },
    agentInput: { label: "Agent input", info: "Message for the agent.", kind: "textarea" },
    conversation: { label: "Conversation", info: "Conversation ID, to continue a conversation." },
    sourceUrl: { label: "Source URL", info: "URL of the document." },
    outputFormats: {
      label: "Output formats",
      info: "Formats to create, such as md or json.",
      kind: "list",
      default: "md",
    },
    audio: { label: "Audio", info: "Audio file.", kind: "file" },
    language: { label: "Language", info: "Language code, such as en or pt_BR." },
    promptId: { label: "Prompt ID", info: "ID of the saved prompt." },
    variables: {
      label: "Variables (JSON)",
      info: "Values for the prompt variables.",
      kind: "json",
      default: "{}",
    },
    promptLabel: { label: "Prompt label", info: "Label of the prompt version." },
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
    extract: {
      label: "Extract data",
      method: "POST",
      path: "/v1/extractions",
      body: { schemaId: "schemaId", model: "model", inputText: "inputText" },
      fields: ["schemaId", "model", "inputText", "additionalFields"],
      required: ["schemaId", "model", "inputText"],
    },
    startExtraction: {
      label: "Start background extraction",
      method: "POST",
      path: "/v1/extractions/async",
      body: { schemaId: "schemaId", model: "model", inputText: "inputText" },
      fields: ["schemaId", "model", "inputText", "additionalFields"],
      required: ["schemaId", "model", "inputText"],
    },
    getExtraction: {
      label: "Get extraction",
      method: "GET",
      path: "/v1/extractions/{extractionId}",
      fields: ["extractionId"],
      required: ["extractionId"],
    },
    runAgent: {
      label: "Run agent",
      method: "POST",
      path: "/v1/responses",
      body: { model: "agentModel", input: "agentInput", conversation: "conversation" },
      fields: ["agentModel", "agentInput", "conversation", "additionalFields"],
      required: ["agentModel", "agentInput"],
    },
    listAgents: {
      label: "List agents",
      method: "GET",
      path: "/v1/agents",
      fields: ["additionalFields"],
    },
    convertUrl: {
      label: "Convert document from URL",
      method: "POST",
      path: "/v1/convert/source",
      body: { "sources.0.url": "sourceUrl", "options.options.outputFormats": "outputFormats" },
      constants: { "sources.0.kind": "http" },
      fields: ["sourceUrl", "outputFormats"],
      required: ["sourceUrl"],
    },
    transcribe: {
      label: "Transcribe audio",
      method: "POST",
      path: "/v1/audio/transcriptions",
      body: { file: "audio", model: "model", language: "language" },
      bodyType: "multipart",
      fields: ["audio", "model", "language", "additionalFields"],
      required: ["audio", "model"],
    },
    compilePrompt: {
      label: "Fill in saved prompt",
      method: "POST",
      path: "/v1/prompts/{promptId}/compile",
      body: { variables: "variables", label: "promptLabel" },
      fields: ["promptId", "variables", "promptLabel", "additionalFields"],
      required: ["promptId"],
    },
    listSchemas: {
      label: "List extraction schemas",
      method: "GET",
      path: "/v1/schemas",
      fields: ["additionalFields"],
    },
    listModels: { label: "List models", method: "GET", path: "/v1/models", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class TwoKwPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default TwoKwPlugin;
