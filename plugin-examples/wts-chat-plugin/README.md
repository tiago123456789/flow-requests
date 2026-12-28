# WTS Chat Plugin

Send messages and manage contacts, sessions, chatbots and CRM cards in WTS Chat. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-wts](https://www.npmjs.com/package/n8n-nodes-wts) (#80). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
WtsChatPlugin
```

- npm package: `wts-chat-plugin-flow-requests`
- CDN (browser): https://unpkg.com/wts-chat-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/wts-chat-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `WtsChatPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | WTS Chat API token. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /chat/v1/message/send` |
| `sendFile` | Send file from URL | `POST /chat/v1/message/send` |
| `sendTemplate` | Send template | `POST /chat/v1/message/send` |
| `getMessageStatus` | Get message status | `GET /chat/v1/message/{messageId}/status` |
| `listMessages` | List messages of a session | `GET /chat/v1/message` |
| `getSession` | Get session | `GET /chat/v1/session/{sessionId}` |
| `setSessionStatus` | Change session status | `PUT /chat/v1/session/{sessionId}/status` |
| `transferSession` | Transfer session | `PUT /chat/v1/session/{sessionId}/transfer` |
| `assignSession` | Assign session to user | `PUT /chat/v1/session/{sessionId}/assignee` |
| `completeSession` | Complete session | `PUT /chat/v1/session/{sessionId}/complete` |
| `startChatbot` | Start chatbot | `POST /chat/v1/chatbot/send` |
| `createContact` | Create contact | `POST /core/v1/contact` |
| `updateContact` | Update contact | `PUT /core/v1/contact/{contactId}` |
| `findContact` | Find contact by phone | `GET /core/v1/contact/phonenumber/{phoneNumber}` |
| `listContacts` | List contacts | `GET /core/v1/contact` |
| `createCard` | Create CRM card | `POST /crm/v1/panel/card` |
| `updateCard` | Update CRM card | `PUT /crm/v1/panel/card/{cardId}` |
| `addCardNote` | Add note to CRM card | `POST /crm/v1/panel/card/{cardId}/note` |
| `getPanel` | Get CRM panel | `GET /crm/v1/panel/{panelId}` |
| `listTemplates` | List templates of a channel | `GET /chat/v1/template` |
| `listChannels` | List channels | `GET /chat/v1/channel` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `from` | text | `sendText` (required), `sendFile` (required), `sendTemplate` (required), `startChatbot` (required) | Channel number or ID that sends the message. |
| `to` | text | `sendText` (required), `sendFile` (required), `sendTemplate` (required), `startChatbot` (required) | Recipient's phone number with country code. |
| `message` | textarea | `sendText` (required) | Message text to send. |
| `additionalFields` | json-editor | `sendText`, `sendFile`, `sendTemplate`, `listMessages`, `getSession`, `setSessionStatus`, `transferSession`, `assignSession`, `completeSession`, `startChatbot`, `createContact`, `updateContact`, `listContacts`, `createCard`, `updateCard`, `addCardNote`, `getPanel`, `listTemplates`, `listChannels` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `fileUrl` | text | `sendFile` (required) | Public http(s) URL of the file. |
| `caption` | textarea | `sendFile` | Optional caption shown with the media. |
| `templateId` | text | `sendTemplate` (required) | ID of the template. |
| `parameters` | json-editor | `sendTemplate` | Object with the template parameters. JSON. |
| `messageId` | text | `getMessageStatus` (required) | ID of the message. |
| `sessionId` | text | `listMessages` (required), `getSession` (required), `setSessionStatus` (required), `transferSession` (required), `assignSession` (required), `completeSession` (required) | ID of the chat session. |
| `sessionStatus` | text | `setSessionStatus` (required) | New session status, such as IN_PROGRESS or COMPLETED. |
| `transferType` | select | `transferSession` (required) | Who receives the session. One of `DEPARTMENT`, `USER`. |
| `departmentId` | text | `transferSession` | ID of the department. |
| `userId` | text | `transferSession`, `assignSession` (required) | ID of the user. |
| `botKey` | text | `startChatbot` (required) | Key of the chatbot. |
| `contactName` | text | `createContact` (required), `updateContact` | Name of the contact. |
| `phoneNumber` | text | `createContact` (required), `updateContact`, `findContact` (required) | Phone number of the contact with country code. |
| `email` | text | `createContact`, `updateContact` | Email address. |
| `contactId` | text | `updateContact` (required) | ID of the contact. |
| `page` | text | `listContacts` | Page number to return. |
| `perPage` | text | `listContacts` | Results per page. |
| `orderBy` | text | `listContacts` | Field used for sorting, such as createdAt. |
| `orderDirection` | select | `listContacts` | Sort direction. One of `ASCENDING`, `DESCENDING`. |
| `stepId` | text | `createCard` (required), `updateCard` | ID of the panel step. |
| `title` | text | `createCard` (required), `updateCard` | Title to show or save. |
| `description` | textarea | `createCard`, `updateCard` | Description text. |
| `responsibleUserId` | text | `createCard`, `updateCard` | ID of the user responsible for the card. |
| `contactIds` | text | `createCard` | IDs of the contacts linked to the card. Comma-separated or a JSON array. |
| `cardId` | text | `updateCard` (required), `addCardNote` (required) | ID of the card. |
| `note` | textarea | `addCardNote` (required) | Text of the note. |
| `panelId` | text | `getPanel` (required) | ID of the CRM panel. |
| `channelId` | text | `listTemplates` (required) | ID of the channel. |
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
  "type": "WtsChatPlugin",
  "name": "wtsChatStep",
  "setting": {
    "action": "sendText",
    "apiKey": "{{this.state.envData.WTS_CHAT_API_KEY}}",
    "from": "{{this.state.steps.previous.output.data.from}}",
    "to": "{{this.state.steps.previous.output.data.to}}",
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
