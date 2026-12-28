import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "DeepSeekPlugin",
  description: "Generate text and chat completions with DeepSeek models.",
  aiDescription: "Generate text and chat completions with DeepSeek models. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "https://api.deepseek.com",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  defaultAction: "chat",
  connection: ["apiKey"],
  requiredConnection: ["apiKey"],
  fields: {
    apiKey: { label: "API key", info: "DeepSeek API key.", secret: true },
    model: {
      label: "Model",
      info: "DeepSeek model. List models returns the current names.",
      default: "deepseek-chat",
    },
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
    textBefore: { label: "Text before", info: "Text or code to continue.", kind: "textarea" },
    suffix: { label: "Suffix", info: "Text that comes after the completion.", kind: "textarea" },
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
      path: "/chat/completions",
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
      path: "/chat/completions",
      body: {
        model: "model",
        messages: "messages",
        temperature: "temperature",
        max_tokens: "maxTokens",
      },
      fields: ["model", "messages", "temperature", "maxTokens", "additionalFields"],
      required: ["model", "messages"],
    },
    chatJson: {
      label: "Send prompt and get JSON",
      method: "POST",
      path: "/chat/completions",
      body: {
        model: "model",
        "messages.0.content": "systemPrompt",
        "messages.1.content": "prompt",
        temperature: "temperature",
        max_tokens: "maxTokens",
      },
      constants: {
        "messages.0.role": "system",
        "messages.0.content": "Reply only with valid JSON.",
        "messages.1.role": "user",
        "response_format.type": "json_object",
      },
      fields: ["model", "systemPrompt", "prompt", "temperature", "maxTokens", "additionalFields"],
      required: ["model", "prompt"],
    },
    fillInMiddle: {
      label: "Complete between two texts",
      method: "POST",
      path: "/beta/completions",
      body: { model: "model", prompt: "textBefore", suffix: "suffix", max_tokens: "maxTokens" },
      fields: ["model", "textBefore", "suffix", "maxTokens", "additionalFields"],
      required: ["model", "textBefore"],
    },
    listModels: { label: "List models", method: "GET", path: "/models", fields: [] },
    getBalance: { label: "Get balance", method: "GET", path: "/user/balance", fields: [] },
    customRequest: {
      label: "Custom API request",
      method: "",
      path: "",
      fields: ["requestMethod", "requestPath", "requestQuery", "requestBody"],
      required: ["requestMethod", "requestPath"],
    },
  },
};

class DeepSeekPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default DeepSeekPlugin;
