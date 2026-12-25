# Wasapi Plugin

Send WhatsApp Business messages and manage contacts, campaigns and funnels with Wasapi. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@wasapi/n8n-nodes-wasapi](https://www.npmjs.com/package/@wasapi/n8n-nodes-wasapi) (#79). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
WasapiPlugin
```

- npm package: `wasapi-plugin-flow-requests`
- CDN (browser): https://unpkg.com/wasapi-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/wasapi-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `WasapiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Wasapi API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendMessage` (default) | Send message | `POST /whatsapp-messages` |
| `sendImage` | Send image | `POST /whatsapp-messages/attachment` |
| `sendVideo` | Send video | `POST /whatsapp-messages/attachment` |
| `sendDocument` | Send document | `POST /whatsapp-messages/attachment` |
| `sendTemplate` | Send template | `POST /whatsapp-messages/send-template` |
| `assignConversation` | Change conversation status or agent | `POST /whatsapp-messages/change-status` |
| `listContacts` | List contacts | `GET /contacts` |
| `createContact` | Create contact | `POST /contacts` |
| `updateContact` | Update contact | `PUT /contacts/{waId}` |
| `deleteContact` | Delete contact | `DELETE /contacts/{waId}` |
| `toggleBot` | Turn bot on or off | `POST /contacts/{waId}/toggle-bot` |
| `listNumbers` | List WhatsApp numbers | `GET /whatsapp-numbers` |
| `listTemplates` | List templates | `GET /whatsapp-templates` |
| `listCampaigns` | List campaigns | `GET /campaigns` |
| `listFunnels` | List funnels | `GET /funnels` |
| `moveFunnelContact` | Move contact to funnel stage | `POST /funnels/stage/move-contact` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `fromId` | text | `sendMessage` (required), `sendImage` (required), `sendVideo` (required), `sendDocument` (required), `sendTemplate` (required), `assignConversation` (required), `toggleBot` (required) | ID of your WhatsApp number. List WhatsApp numbers returns it. |
| `waId` | text | `sendMessage` (required), `sendImage` (required), `sendVideo` (required), `sendDocument` (required), `assignConversation` (required), `updateContact` (required), `deleteContact` (required), `toggleBot` (required) | Recipient's number with country code, digits only. |
| `message` | textarea | `sendMessage` (required), `assignConversation` | Message text to send. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaUrl` | text | `sendImage` (required), `sendVideo` (required), `sendDocument` (required) | Public http(s) URL of the media file. |
| `caption` | textarea | `sendImage`, `sendVideo`, `sendDocument` | Optional caption shown with the media. |
| `templateVars` | json-editor | `sendTemplate` | Extra template values, such as body_vars or url_file. JSON. |
| `recipients` | text | `sendTemplate` (required) | Recipient numbers, separated by commas. |
| `templateId` | text | `sendTemplate` (required) | ID of the template. |
| `conversationState` | select | `assignConversation` (required) | Status of the conversation. One of `open`, `hold`, `closed`. Default: `open`. |
| `agentId` | text | `assignConversation` | ID of the agent. |
| `search` | text | `listContacts` | Text to search for. |
| `page` | text | `listContacts` | Page number to return. |
| `firstName` | text | `createContact` (required), `updateContact` | First name. |
| `lastName` | text | `createContact`, `updateContact` | Last name. |
| `email` | text | `createContact`, `updateContact` | Email address. |
| `phone` | text | `createContact` (required) | Phone number with country code, digits only, such as 5511999999999. |
| `countryCode` | text | `createContact` | Country calling code, such as 55. |
| `botAction` | select | `toggleBot` (required) | What to do with the bot. One of `enable`, `disable`, `disable_permanently`. |
| `funnelContactId` | text | `moveFunnelContact` (required) | ID of the contact in the funnel. |
| `stageId` | text | `moveFunnelContact` (required) | ID of the target funnel stage. |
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
  "type": "WasapiPlugin",
  "name": "wasapiStep",
  "setting": {
    "action": "sendMessage",
    "apiKey": "{{this.state.envData.WASAPI_API_KEY}}",
    "fromId": "{{this.state.steps.previous.output.data.fromId}}",
    "waId": "{{this.state.steps.previous.output.data.waId}}",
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
