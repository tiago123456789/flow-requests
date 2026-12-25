import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "DashScopePlugin",
  description: "Chat with Qwen models and create embeddings through Alibaba Cloud DashScope.",
  aiDescription: "Chat with Qwen models and create embeddings through Alibaba Cloud DashScope. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "chat",
  connection: ["baseUrl", "apiKey"],
  requiredConnection: ["baseUrl", "apiKey"],
  fields: {
    baseUrl: {
      label: "API URL",
      info: "Use https://dashscope-intl.aliyuncs.com for international accounts.",
      default: "https://dashscope.aliyuncs.com",
    },
    apiKey: { label: "API key", info: "DashScope API key.", secret: true },
    model: { label: "Model", info: "Model name.", default: "qwen-plus" },
    systemPrompt: {
      label: "System prompt",
      info: "Optional instructions that set the model's behaviour.",
      kind: "textarea",
    },
    prompt: { label: "Prompt", info: "Prompt or instruction.", kind: "textarea" },
    temperature: {
      label: "Temperature",
      info: "Sampling temperature. Higher values give more varied output.",
      kind: "number",
    },
    maxTokens: { label: "Max tokens", info: "Maximum number of tokens to generate.", kind: "number" },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    messages: {
      label: "Messages (JSON)",
      info: "Conversation, such as [{\"role\":\"user\",\"content\":\"Hi\"}].",
      kind: "json",
    },
    visionModel: { label: "Vision model", info: "Vision model name.", default: "qwen-vl-plus" },
    imageUrl: { label: "Image URL", info: "Public URL or Base64 data URL of the image." },
    embeddingModel: {
      label: "Embedding model",
      info: "Embedding model name.",
      default: "text-embedding-v4",
    },
    input: { label: "Input", info: "Texts to embed.", kind: "list" },
    dimensions: { label: "Dimensions", info: "Number of dimensions.", kind: "number" },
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
    chat: {
      label: "Send prompt",
      method: "POST",
      path: "/compatible-mode/v1/chat/completions",
      body: {
        model: "model",
        "messages.0.content": "systemPrompt",
        "messages.1.content": "prompt",
        temperature: "temperature",
        max_tokens: "maxTokens",
      },
      constants: {
        "messages.0.role": "system",
        "messages.0.content": "You are a helpful assistant.",
        "messages.1.role": "user",
      },
      fields: ["model", "systemPrompt", "prompt", "temperature", "maxTokens", "additionalFields"],
      required: ["model", "prompt"],
    },
    chatMessages: {
      label: "Send conversation",
      method: "POST",
      path: "/compatible-mode/v1/chat/completions",
      body: {
        model: "model",
        messages: "messages",
        temperature: "temperature",
        max_tokens: "maxTokens",
      },
      fields: ["model", "messages", "temperature", "maxTokens", "additionalFields"],
      required: ["model", "messages"],
    },
    askAboutImage: {
      label: "Ask about image",
      method: "POST",
      path: "/compatible-mode/v1/chat/completions",
      body: {
        model: "visionModel",
        "messages.0.content.0.image_url.url": "imageUrl",
        "messages.0.content.1.text": "prompt",
      },
      constants: {
        "messages.0.role": "user",
        "messages.0.content.0.type": "image_url",
        "messages.0.content.1.type": "text",
      },
      fields: ["visionModel", "imageUrl", "prompt", "additionalFields"],
      required: ["visionModel", "imageUrl", "prompt"],
    },
    embeddings: {
      label: "Create embeddings",
      method: "POST",
      path: "/compatible-mode/v1/embeddings",
      body: { model: "embeddingModel", input: "input", dimensions: "dimensions" },
      fields: ["embeddingModel", "input", "dimensions", "additionalFields"],
      required: ["embeddingModel", "input"],
    },
    listModels: { label: "List models", method: "GET", path: "/compatible-mode/v1/models", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class DashScopePlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default DashScopePlugin;
