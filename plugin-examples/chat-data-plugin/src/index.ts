import { RestPlugin, type RestDefinition } from "./rest-plugin";

const definition: RestDefinition = {
  name: "ChatDataPlugin",
  description: "Talk to Chat Data chatbots and manage their training, conversations and leads.",
  aiDescription: "Talk to Chat Data chatbots and manage their training, conversations and leads. Select an action, then fill in the settings that belong to it. Use customRequest for endpoints without a dedicated action.",
  baseUrl: "{baseUrl}/api/v2",
  headers: {
    Authorization: "Bearer {apiKey}",
  },
  failures: [{
  path: "status",
  equals: "error",
}],
  defaultAction: "chat",
  connection: ["baseUrl", "apiKey"],
  requiredConnection: ["baseUrl", "apiKey"],
  fields: {
    baseUrl: { label: "API URL", info: "Chat Data API URL.", default: "https://api.chat-data.com" },
    apiKey: { label: "API key", info: "Chat Data API key.", secret: true },
    chatbotId: { label: "Chatbot ID", info: "ID of the chatbot." },
    messages: {
      label: "Messages (JSON)",
      info: "Conversation so far, such as [{\"role\":\"user\",\"content\":\"Hi\"}].",
      kind: "json",
    },
    conversationId: { label: "Conversation ID", info: "ID of the conversation." },
    basePrompt: {
      label: "Base prompt",
      info: "Instructions that define how the chatbot behaves.",
      kind: "textarea",
    },
    additionalFields: {
      label: "Additional fields (JSON)",
      info: "Optional JSON object with any other parameters the API accepts for this action.",
      kind: "json",
    },
    message: { label: "Message", info: "Message text to send.", kind: "textarea" },
    senderRole: {
      label: "Sender role",
      info: "Role of the sender accepted by Chat Data, such as assistant.",
    },
    startTimestamp: {
      label: "Start timestamp",
      info: "Start of the period in milliseconds since 1970.",
      kind: "number",
    },
    endTimestamp: {
      label: "End timestamp",
      info: "End of the period in milliseconds since 1970.",
      kind: "number",
    },
    source: { label: "Source", info: "Only results from this source, such as api or whatsapp." },
    start: { label: "Start", info: "Number of results to skip.", kind: "number" },
    chatbotName: { label: "Chatbot name", info: "Name of the new chatbot." },
    model: { label: "Model", info: "Model identifier." },
    sourceText: { label: "Source text", info: "Text to train the chatbot with.", kind: "textarea" },
    urls: { label: "Urls", info: "URLs to train the chatbot with.", kind: "list" },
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
      label: "Ask the chatbot",
      method: "POST",
      path: "/chat",
      body: {
        chatbotId: "chatbotId",
        messages: "messages",
        conversationId: "conversationId",
        basePrompt: "basePrompt",
      },
      constants: { stream: false },
      fields: ["chatbotId", "messages", "conversationId", "basePrompt", "additionalFields"],
      required: ["chatbotId", "messages"],
    },
    sendMessage: {
      label: "Send message to a conversation",
      method: "POST",
      path: "/live-chat",
      body: {
        chatbotId: "chatbotId",
        conversationId: "conversationId",
        message: "message",
        role: "senderRole",
      },
      fields: ["chatbotId", "conversationId", "message", "senderRole", "additionalFields"],
      required: ["chatbotId", "conversationId", "message", "senderRole"],
    },
    listLeads: {
      label: "List leads",
      method: "GET",
      path: "/get-customers/{chatbotId}",
      query: {
        startTimestamp: "startTimestamp",
        endTimestamp: "endTimestamp",
        source: "source",
        start: "start",
      },
      fields: [
        "chatbotId",
        "startTimestamp",
        "endTimestamp",
        "source",
        "start",
        "additionalFields",
      ],
      required: ["chatbotId", "startTimestamp", "endTimestamp"],
    },
    listConversations: {
      label: "List conversations",
      method: "GET",
      path: "/get-conversations/{chatbotId}",
      query: {
        startTimestamp: "startTimestamp",
        endTimestamp: "endTimestamp",
        source: "source",
        start: "start",
      },
      fields: [
        "chatbotId",
        "startTimestamp",
        "endTimestamp",
        "source",
        "start",
        "additionalFields",
      ],
      required: ["chatbotId", "startTimestamp", "endTimestamp"],
    },
    listChatbots: { label: "List chatbots", method: "GET", path: "/get-chatbots", fields: [] },
    getStatus: {
      label: "Get chatbot status",
      method: "GET",
      path: "/chatbot/status/{chatbotId}",
      fields: ["chatbotId"],
      required: ["chatbotId"],
    },
    createChatbot: {
      label: "Create chatbot",
      method: "POST",
      path: "/create-chatbot",
      body: {
        chatbotName: "chatbotName",
        model: "model",
        sourceText: "sourceText",
        urlsToScrape: "urls",
      },
      fields: ["chatbotName", "model", "sourceText", "urls", "additionalFields"],
      required: ["chatbotName"],
    },
    retrainChatbot: {
      label: "Retrain chatbot",
      method: "POST",
      path: "/retrain-chatbot",
      body: { chatbotId: "chatbotId", sourceText: "sourceText", urlsToScrape: "urls" },
      fields: ["chatbotId", "sourceText", "urls", "additionalFields"],
      required: ["chatbotId"],
    },
    updatePrompt: {
      label: "Update base prompt",
      method: "POST",
      path: "/update-chatbot-settings",
      body: { chatbotId: "chatbotId", basePrompt: "basePrompt" },
      fields: ["chatbotId", "basePrompt", "additionalFields"],
      required: ["chatbotId", "basePrompt"],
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

class ChatDataPlugin extends RestPlugin {
  protected readonly definition = definition;
}

export default ChatDataPlugin;
