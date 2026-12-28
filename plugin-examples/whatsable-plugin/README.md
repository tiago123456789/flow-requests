# WhatsAble Plugin

Send WhatsApp messages with the WhatsAble products: Notifier, Notifyer and WhatsAble. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-whatsable](https://www.npmjs.com/package/n8n-nodes-whatsable) (#74). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
WhatsAblePlugin
```

- npm package: `whatsable-plugin-flow-requests`
- CDN (browser): https://unpkg.com/whatsable-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/whatsable-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `WhatsAblePlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | API key of the WhatsAble product you are using. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendNotifier` (default) | Send message (Notifier) | `POST /n8n/send-message` |
| `sendWhatsable` | Send message (WhatsAble) | `POST /whatsable-send-message` |
| `sendTemplate` | Send template (Notifyer) | `POST /n8n/messages/send` |
| `listTemplates` | List templates (Notifyer) | `GET /n8n-templates` |
| `updateContact` | Update contact (Notifyer) | `PUT /n8n/recipient/details/update` |
| `sendToGroup` | Send message to group (WhatsAble) | `POST /api/whatsapp/messages/v2.0.0/group-send` |
| `listGroups` | List groups (WhatsAble) | `GET /api/groups/automation/groups` |
| `checkApiKey` | Check API key | `GET /check-api-key-across-projects` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `phone` | text | `sendNotifier` (required), `sendWhatsable` (required), `sendTemplate` (required), `updateContact` (required) | Phone number with country code, digits only, such as 5511999999999. |
| `message` | textarea | `sendNotifier` (required), `sendWhatsable` (required), `sendToGroup` (required) | Message text to send. |
| `attachmentUrl` | text | `sendNotifier`, `sendWhatsable` | Optional public URL of a file to attach. |
| `fileName` | text | `sendNotifier`, `sendWhatsable` | File name including the extension. |
| `additionalFields` | json-editor | `sendNotifier`, `sendWhatsable`, `sendTemplate`, `listTemplates`, `updateContact`, `sendToGroup`, `listGroups` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `templateId` | text | `sendTemplate` (required) | ID of the template. |
| `templateVariables` | json-editor | `sendTemplate` | Template variables object. JSON. |
| `note` | text | `sendTemplate`, `updateContact` | Note saved on the contact. |
| `labels` | text | `sendTemplate`, `updateContact` | Labels for the contact. Comma-separated or a JSON array. |
| `groupId` | text | `sendToGroup` (required) | ID of the group. |
| `groupSession` | text | `sendToGroup` (required) | Session ID of the group. |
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
  "type": "WhatsAblePlugin",
  "name": "whatsableStep",
  "setting": {
    "action": "sendNotifier",
    "apiKey": "{{this.state.envData.WHATSABLE_API_KEY}}",
    "phone": "{{this.state.steps.previous.output.data.phone}}",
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
