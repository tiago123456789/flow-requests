# Skill: Zupost Plugin

**Name:** ZupostPlugin  
**Version:** 1.0.0  
**npm package:** zupost-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/zupost-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/zupost-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ZupostPlugin

---

## Description

Send transactional emails and campaigns and manage contacts with Zupost. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send an email with HTML, Markdown or a Zupost template.
- Send a prepared campaign.
- Add contacts or suppress an address.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Zupost API URL. Default: `https://api.zupost.com`. |
| `apiKey` | text | yes | Zupost API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `sendEmail` (default) | Send email | `POST /email/send` |
| `saveContact` | Create or update contact | `PUT /contacts` |
| `getContact` | Get contact | `GET /contacts/{contactId}` |
| `findContact` | Find contact by email | `GET /contacts/by-email` |
| `listContacts` | List contacts | `GET /contacts` |
| `deleteContact` | Delete contact | `DELETE /contacts/{contactId}` |
| `sendCampaign` | Send campaign | `POST /campaign/send` |
| `listCampaigns` | List campaigns | `GET /campaigns` |
| `listTemplates` | List templates | `GET /templates` |
| `suppressEmail` | Suppress email address | `POST /suppressions` |
| `unsuppressEmail` | Remove suppression | `DELETE /suppressions/{email}` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `from` | text | `sendEmail` (required) | Sender, such as Jane <jane@example.com>. The domain must be verified. |
| `to` | text | `sendEmail` (required) | Recipient addresses. Comma-separated or a JSON array. |
| `subject` | text | `sendEmail` | Email subject. A template can provide it. |
| `html` | code-editor | `sendEmail` | HTML body. |
| `markdown` | textarea | `sendEmail` | Markdown body, used instead of HTML. |
| `templateId` | text | `sendEmail` | ID of the template. |
| `variables` | json-editor | `sendEmail` | Template variables object. JSON. |
| `cc` | text | `sendEmail` | CC addresses. Comma-separated or a JSON array. |
| `bcc` | text | `sendEmail` | BCC addresses. Comma-separated or a JSON array. |
| `replyTo` | text | `sendEmail` | Reply-to address. |
| `additionalFields` | json-editor | `sendEmail`, `saveContact`, `listContacts`, `sendCampaign`, `listCampaigns`, `listTemplates`, `suppressEmail` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `email` | text | `saveContact` (required), `findContact` (required), `suppressEmail` (required), `unsuppressEmail` (required) | Email address. |
| `contactName` | text | `saveContact` | Name of the contact. |
| `tags` | text | `saveContact` | Tags of the contact. Comma-separated or a JSON array. |
| `locale` | text | `saveContact` | Language of the contact, such as en. |
| `contactId` | text | `getContact` (required), `deleteContact` (required) | ID of the contact. |
| `search` | text | `listContacts` | Text to search for. |
| `campaignId` | text | `sendCampaign` (required) | ID of the campaign. |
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

- `{{this.state.steps.zupostStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.zupostStep.output.data}}` — the full result
- `{{this.state.steps.zupostStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ZupostPlugin",
  "name": "zupostStep",
  "setting": {
    "action": "sendEmail",
    "baseUrl": "{{this.state.envData.ZUPOST_BASE_URL}}",
    "apiKey": "{{this.state.envData.ZUPOST_API_KEY}}",
    "from": "{{this.state.steps.previous.output.data.from}}",
    "to": "{{this.state.steps.previous.output.data.to}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
