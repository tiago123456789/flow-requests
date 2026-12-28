import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ZscalerAiGuardPlugin",
  description: "Scan prompts and AI responses for security and policy problems with Zscaler AI Guard.",
  aiDescription: "Scan prompts and AI responses for security and policy problems with Zscaler AI Guard. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.{cloud}.zseclipse.net",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "scanPrompt",
  connection: ["apiKey", "cloud"],
  requiredConnection: ["apiKey", "cloud"],
  fields: {
    apiKey: { label: "API key", info: "AI Guard API key.", secret: true },
    cloud: { label: "Cloud", info: "Zscaler cloud, such as us1.", default: "us1" },
    content: { label: "Content", info: "Text to scan.", kind: "textarea" },
    transactionId: { label: "Transaction ID", info: "Your own ID that links a prompt and its response." },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    policyId: { label: "Policy ID", info: "ID of the policy to apply.", kind: "number" },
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
    scanPrompt: {
      label: "Scan prompt",
      method: "POST",
      path: "/v1/detection/resolve-and-execute-policy",
      body: { content: "content", transactionId: "transactionId" },
      constants: { direction: "IN" },
      fields: ["content", "transactionId", "additionalFields"],
      required: ["content"],
    },
    scanResponse: {
      label: "Scan AI response",
      method: "POST",
      path: "/v1/detection/resolve-and-execute-policy",
      body: { content: "content", transactionId: "transactionId" },
      constants: { direction: "OUT" },
      fields: ["content", "transactionId", "additionalFields"],
      required: ["content"],
    },
    scanPromptWithPolicy: {
      label: "Scan prompt with a policy",
      method: "POST",
      path: "/v1/detection/execute-policy",
      body: { content: "content", policyId: "policyId", transactionId: "transactionId" },
      constants: { direction: "IN" },
      fields: ["content", "policyId", "transactionId", "additionalFields"],
      required: ["content", "policyId"],
    },
    scanResponseWithPolicy: {
      label: "Scan AI response with a policy",
      method: "POST",
      path: "/v1/detection/execute-policy",
      body: { content: "content", policyId: "policyId", transactionId: "transactionId" },
      constants: { direction: "OUT" },
      fields: ["content", "policyId", "transactionId", "additionalFields"],
      required: ["content", "policyId"],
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

class ZscalerAiGuardPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ZscalerAiGuardPlugin;
