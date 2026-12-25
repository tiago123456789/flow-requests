# Skill: WhatsAble Plugin

**Name:** WhatsAblePlugin  
**Version:** 1.0.0  
**npm package:** whatsable-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/whatsable-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/whatsable-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** WhatsAblePlugin

---

## Description

Send WhatsApp messages with the WhatsAble products: Notifier, Notifyer and WhatsAble. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send a WhatsApp notification to yourself or your team.
- Send a WhatsApp template message to a customer.
- Update notes or labels of a Notifyer contact.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | API key of the WhatsAble product you are using. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.whatsableStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.whatsableStep.output.data}}` — the full result
- `{{this.state.steps.whatsableStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
