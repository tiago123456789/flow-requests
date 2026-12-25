import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ZhipuPlugin",
  description: "Generate text, images, video, speech and embeddings with Zhipu GLM models.",
  aiDescription: "Generate text, images, video, speech and embeddings with Zhipu GLM models. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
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
      info: "Use https://api.z.ai/api/paas/v4 for international accounts.",
      default: "https://open.bigmodel.cn/api/paas/v4",
    },
    apiKey: { label: "API key", info: "Zhipu API key.", secret: true },
    model: { label: "Model", info: "Model identifier." },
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
    input: { label: "Input", info: "Texts to embed.", kind: "list" },
    size: { label: "Size", info: "Image size, such as 1024x1024." },
    imageUrl: { label: "Image URL", info: "Optional image the video starts from." },
    taskId: { label: "Task ID", info: "Task ID returned by Create video." },
    speechText: { label: "Speech text", info: "Text to speak.", kind: "textarea" },
    voice: { label: "Voice", info: "Name of the voice." },
    audio: { label: "Audio", info: "Audio file.", kind: "file" },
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
    embeddings: {
      label: "Create embeddings",
      method: "POST",
      path: "/embeddings",
      body: { model: "model", input: "input" },
      fields: ["model", "input", "additionalFields"],
      required: ["model", "input"],
    },
    createImage: {
      label: "Create image",
      method: "POST",
      path: "/images/generations",
      body: { model: "model", prompt: "prompt", size: "size" },
      fields: ["model", "prompt", "size", "additionalFields"],
      required: ["model", "prompt"],
    },
    createVideo: {
      label: "Create video",
      method: "POST",
      path: "/videos/generations",
      body: { model: "model", prompt: "prompt", image_url: "imageUrl" },
      fields: ["model", "prompt", "imageUrl", "additionalFields"],
      required: ["model"],
    },
    getResult: {
      label: "Get background result",
      method: "GET",
      path: "/async-result/{taskId}",
      fields: ["taskId"],
      required: ["taskId"],
    },
    textToSpeech: {
      label: "Text to speech",
      method: "POST",
      path: "/audio/speech",
      body: { model: "model", input: "speechText", voice: "voice" },
      fields: ["model", "speechText", "voice", "additionalFields"],
      required: ["model", "speechText", "voice"],
    },
    transcribe: {
      label: "Transcribe audio",
      method: "POST",
      path: "/audio/transcriptions",
      body: { file: "audio", model: "model" },
      bodyType: "multipart",
      fields: ["audio", "model", "additionalFields"],
      required: ["audio", "model"],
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

class ZhipuPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ZhipuPlugin;
