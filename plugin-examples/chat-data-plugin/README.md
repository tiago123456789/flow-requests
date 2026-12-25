# Chat Data Plugin

Talk to Chat Data chatbots and manage their training, conversations and leads. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-chat-data](https://www.npmjs.com/package/n8n-nodes-chat-data) (#49). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ChatDataPlugin
```

- npm package: `chat-data-plugin-flow-requests`
- CDN (browser): https://unpkg.com/chat-data-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/chat-data-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ChatDataPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Chat Data API URL. Default: `https://api.chat-data.com`. |
| `apiKey` | text | yes | Chat Data API key. |

## Actions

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

## Action settings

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

## Output

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason", "status": 401 }
```

Missing or invalid settings throw an error before anything runs.

## Example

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

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.

See `skill.md` for the machine-readable description used by AI agents.
