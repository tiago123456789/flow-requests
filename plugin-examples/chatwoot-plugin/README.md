# Chatwoot Plugin

Manage contacts, conversations and messages in Chatwoot, cloud or self-hosted. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community nodes [n8n-nodes-chatwoot](https://www.npmjs.com/package/n8n-nodes-chatwoot) (#3), [@devlikeapro/n8n-nodes-chatwoot](https://www.npmjs.com/package/@devlikeapro/n8n-nodes-chatwoot) (#11), [@pixelinfinito/n8n-nodes-chatwoot](https://www.npmjs.com/package/@pixelinfinito/n8n-nodes-chatwoot) (#68), [@fazer-ai/n8n-nodes-chatwoot](https://www.npmjs.com/package/@fazer-ai/n8n-nodes-chatwoot) (#88), [@growy/n8n-nodes-tools-chatwoot](https://www.npmjs.com/package/@growy/n8n-nodes-tools-chatwoot) (#97). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ChatwootPlugin
```

- npm package: `chatwoot-plugin-flow-requests`
- CDN (browser): https://unpkg.com/chatwoot-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/chatwoot-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ChatwootPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | URL of the Chatwoot server. Default: `https://app.chatwoot.com`. |
| `accessToken` | text | yes | Access token from your Chatwoot profile settings. |
| `accountId` | text | yes | Number shown in the dashboard URL after /accounts/. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendMessage` (default) | Send message | `POST /api/v1/accounts/{accountId}/conversations/{conversationId}/messages` |
| `listMessages` | List messages | `GET /api/v1/accounts/{accountId}/conversations/{conversationId}/messages` |
| `createConversation` | Create conversation | `POST /api/v1/accounts/{accountId}/conversations` |
| `getConversation` | Get conversation | `GET /api/v1/accounts/{accountId}/conversations/{conversationId}` |
| `listConversations` | List conversations | `GET /api/v1/accounts/{accountId}/conversations` |
| `setStatus` | Change conversation status | `POST /api/v1/accounts/{accountId}/conversations/{conversationId}/toggle_status` |
| `setPriority` | Change conversation priority | `POST /api/v1/accounts/{accountId}/conversations/{conversationId}/toggle_priority` |
| `assignConversation` | Assign conversation | `POST /api/v1/accounts/{accountId}/conversations/{conversationId}/assignments` |
| `setLabels` | Set conversation labels | `POST /api/v1/accounts/{accountId}/conversations/{conversationId}/labels` |
| `createContact` | Create contact | `POST /api/v1/accounts/{accountId}/contacts` |
| `updateContact` | Update contact | `PATCH /api/v1/accounts/{accountId}/contacts/{contactId}` |
| `getContact` | Get contact | `GET /api/v1/accounts/{accountId}/contacts/{contactId}` |
| `searchContacts` | Search contacts | `GET /api/v1/accounts/{accountId}/contacts/search` |
| `deleteContact` | Delete contact | `DELETE /api/v1/accounts/{accountId}/contacts/{contactId}` |
| `listInboxes` | List inboxes | `GET /api/v1/accounts/{accountId}/inboxes` |
| `listAgents` | List agents | `GET /api/v1/accounts/{accountId}/agents` |
| `listTeams` | List teams | `GET /api/v1/accounts/{accountId}/teams` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `conversationId` | text | `sendMessage` (required), `listMessages` (required), `getConversation` (required), `setStatus` (required), `setPriority` (required), `assignConversation` (required), `setLabels` (required) | ID of the conversation. |
| `message` | textarea | `sendMessage` (required) | Message text to send. |
| `messageType` | select | `sendMessage` | Direction of the message. One of `outgoing`, `incoming`. Default: `outgoing`. |
| `isPrivate` | select | `sendMessage` | Whether to add an internal note instead of replying to the customer. `true` or `false`. |
| `additionalFields` | json-editor | `sendMessage`, `listMessages`, `createConversation`, `listConversations`, `setStatus`, `setPriority`, `assignConversation`, `setLabels`, `createContact`, `updateContact`, `searchContacts` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `contactId` | text | `createConversation` (required), `updateContact` (required), `getContact` (required), `deleteContact` (required) | ID of the contact. |
| `inboxId` | text | `createConversation` (required), `listConversations`, `createContact` | ID of the inbox. |
| `sourceId` | text | `createConversation` | Contact's source ID in the inbox. |
| `conversationStatus` | select | `createConversation`, `listConversations`, `setStatus` (required) | Conversation status. One of `open`, `resolved`, `pending`, `snoozed`. |
| `page` | text | `listConversations`, `searchContacts` | Page number to return. |
| `priority` | select | `setPriority` (required) | Conversation priority. One of `urgent`, `high`, `medium`, `low`. |
| `assigneeId` | text | `assignConversation` | ID of the agent. |
| `teamId` | text | `assignConversation` | ID of the team. |
| `labels` | text | `setLabels` (required) | Labels. This replaces the current labels. Comma-separated or a JSON array. |
| `contactName` | text | `createContact` (required), `updateContact` | Full name of the contact. |
| `email` | text | `createContact`, `updateContact` | Email address. |
| `phoneNumber` | text | `createContact`, `updateContact` | Phone number in E.164 format, such as +5511999999999. |
| `identifier` | text | `createContact`, `updateContact` | Your own unique ID for the contact. |
| `customAttributes` | json-editor | `createContact`, `updateContact` | Object with custom attribute values. JSON. |
| `query` | text | `searchContacts` (required) | Search text. |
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
  "type": "ChatwootPlugin",
  "name": "chatwootStep",
  "setting": {
    "action": "sendMessage",
    "baseUrl": "{{this.state.envData.CHATWOOT_BASE_URL}}",
    "accessToken": "{{this.state.envData.CHATWOOT_ACCESS_TOKEN}}",
    "accountId": "your-accountId",
    "conversationId": "{{this.state.steps.previous.output.data.conversationId}}",
    "message": "{{this.state.steps.previous.output.data.message}}"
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
