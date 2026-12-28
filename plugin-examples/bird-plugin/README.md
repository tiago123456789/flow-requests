# Bird (MessageBird) Plugin

Send email, SMS and WhatsApp messages, verify users and look up numbers with Bird. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@messagebird/n8n-nodes-bird](https://www.npmjs.com/package/@messagebird/n8n-nodes-bird) (#63). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
BirdPlugin
```

- npm package: `bird-plugin-flow-requests`
- CDN (browser): https://unpkg.com/bird-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/bird-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `BirdPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Bird API key. |
| `region` | text | yes | Region of your workspace: the part between the underscores of the API key, such as eu1. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendSms` (default) | Send SMS | `POST /v1/sms/messages` |
| `getSms` | Get SMS | `GET /v1/sms/messages/{messageId}` |
| `sendEmail` | Send email | `POST /v1/email/messages` |
| `getEmail` | Get email | `GET /v1/email/messages/{messageId}` |
| `cancelEmail` | Cancel scheduled email | `POST /v1/email/messages/{messageId}/cancel` |
| `sendWhatsapp` | Send WhatsApp message | `POST /v1/whatsapp/messages` |
| `getWhatsapp` | Get WhatsApp message | `GET /v1/whatsapp/messages/{messageId}` |
| `startVerification` | Send verification code | `POST /v1/verify/verifications` |
| `checkVerification` | Check verification code | `POST /v1/verify/verifications/check` |
| `lookupPhone` | Look up phone number | `POST /v1/lookup/phone-number` |
| `lookupEmail` | Look up email address | `POST /v1/lookup/email` |
| `listNumbers` | List my numbers | `GET /v1/numbers` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `toNumber` | text | `sendSms` (required), `sendWhatsapp` (required) | Recipient phone number in E.164 format, such as +5511999999999. |
| `text` | textarea | `sendSms` (required), `sendEmail` | Text of the message. |
| `from` | text | `sendSms`, `sendEmail` (required), `sendWhatsapp` | Sender address, number or name. |
| `additionalFields` | json-editor | `sendSms`, `sendEmail`, `sendWhatsapp`, `startVerification`, `checkVerification`, `lookupPhone`, `lookupEmail`, `listNumbers` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `messageId` | text | `getSms` (required), `getEmail` (required), `cancelEmail` (required), `getWhatsapp` (required) | ID of the message. |
| `to` | text | `sendEmail` (required) | Recipient addresses. Comma-separated or a JSON array. |
| `subject` | text | `sendEmail` (required) | Email subject. |
| `html` | code-editor | `sendEmail` | HTML version of the email. |
| `scheduledAt` | text | `sendEmail` | When to send, in ISO 8601 format. |
| `template` | json-editor | `sendWhatsapp` | Bird template object with its name, language and components. JSON. |
| `whatsappText` | json-editor | `sendWhatsapp` | WhatsApp text object, such as {"body":"Hello"}. Only allowed inside an open conversation. JSON. |
| `recipient` | json-editor | `startVerification` (required), `checkVerification` (required) | Verification target, such as {"phone_number":"+5511999999999"}. JSON. |
| `verifyOptions` | json-editor | `startVerification` | Verification options such as channels. JSON. |
| `code` | text | `checkVerification` (required) | Code the person typed. |
| `phoneNumber` | text | `lookupPhone` (required) | Phone number in E.164 format. |
| `email` | text | `lookupEmail` (required) | Email address. |
| `limit` | text | `listNumbers` | Maximum number of results to return. |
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
  "type": "BirdPlugin",
  "name": "birdStep",
  "setting": {
    "action": "sendSms",
    "apiKey": "{{this.state.envData.BIRD_API_KEY}}",
    "region": "your-region",
    "toNumber": "{{this.state.steps.previous.output.data.toNumber}}",
    "text": "{{this.state.steps.previous.output.data.text}}"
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
