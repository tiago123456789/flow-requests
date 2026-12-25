# Skill: Chat Data Plugin

**Name:** ChatDataPlugin  
**Version:** 1.0.0  
**npm package:** chat-data-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/chat-data-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/chat-data-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ChatDataPlugin

---

## Description

Talk to Chat Data chatbots and manage their training, conversations and leads. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Ask a Chat Data chatbot a question from a flow.
- Post into a live conversation as a human or the bot.
- Export leads or conversations, or retrain a chatbot.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Chat Data API URL. Default: `https://api.chat-data.com`. |
| `apiKey` | text | yes | Chat Data API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `chat` (default) | Ask the chatbot | `POST /chat` |
| `sendMessage` | Send message to a conversation | `POST /live-chat` |
| `listLeads` | List leads | `GET /get-customers/{chatbotId}` |
| `listConversations` | List conversations | `GET /get-conversations/{chatbotId}` |
| `listChatbots` | List chatbots | `GET /get-chatbots` |
| `getStatus` | Get chatbot status | `GET /chatbot/status/{chatbotId}` |
| `createChatbot` | Create chatbot | `POST /create-chatbot` |
| `retrainChatbot` | Retrain chatbot | `POST /retrain-chatbot` |
| `updatePrompt` | Update base prompt | `POST /update-chatbot-settings` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `chatbotId` | text | `chat` (required), `sendMessage` (required), `listLeads` (required), `listConversations` (required), `getStatus` (required), `retrainChatbot` (required), `updatePrompt` (required) | ID of the chatbot. |
| `messages` | json-editor | `chat` (required) | Conversation so far, such as [{"role":"user","content":"Hi"}]. JSON. |
| `conversationId` | text | `chat`, `sendMessage` (required) | ID of the conversation. |
| `basePrompt` | textarea | `chat`, `updatePrompt` (required) | Instructions that define how the chatbot behaves. |
| `additionalFields` | json-editor | `chat`, `sendMessage`, `listLeads`, `listConversations`, `createChatbot`, `retrainChatbot`, `updatePrompt` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `message` | textarea | `sendMessage` (required) | Message text to send. |
| `senderRole` | text | `sendMessage` (required) | Role of the sender accepted by Chat Data, such as assistant. |
| `startTimestamp` | text | `listLeads` (required), `listConversations` (required) | Start of the period in milliseconds since 1970. |
| `endTimestamp` | text | `listLeads` (required), `listConversations` (required) | End of the period in milliseconds since 1970. |
| `source` | text | `listLeads`, `listConversations` | Only results from this source, such as api or whatsapp. |
| `start` | text | `listLeads`, `listConversations` | Number of results to skip. |
| `chatbotName` | text | `createChatbot` (required) | Name of the new chatbot. |
| `model` | text | `createChatbot` | Model identifier. |
| `sourceText` | textarea | `createChatbot`, `retrainChatbot` | Text to train the chatbot with. |
| `urls` | text | `createChatbot`, `retrainChatbot` | URLs to train the chatbot with. Comma-separated or a JSON array. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.chatDataStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.chatDataStep.output.data}}` — the full result
- `{{this.state.steps.chatDataStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ChatDataPlugin",
  "name": "chatDataStep",
  "setting": {
    "action": "chat",
    "baseUrl": "{{this.state.envData.CHAT_DATA_BASE_URL}}",
    "apiKey": "{{this.state.envData.CHAT_DATA_API_KEY}}",
    "chatbotId": "{{this.state.steps.previous.output.data.chatbotId}}",
    "messages": "{{this.state.steps.previous.output.data.messages}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
