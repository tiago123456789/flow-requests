# Resend Plugin

Send emails and broadcasts and manage contacts, segments, templates and domains with Resend. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-resend](https://www.npmjs.com/package/n8n-nodes-resend) (#45). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ResendPlugin
```

- npm package: `resend-plugin-flow-requests`
- CDN (browser): https://unpkg.com/resend-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/resend-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ResendPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Resend API key, starting with re_. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendEmail` (default) | Send email | `POST /emails` |
| `sendBatch` | Send up to 100 emails | `POST /emails/batch` |
| `getEmail` | Get email | `GET /emails/{emailId}` |
| `listEmails` | List emails | `GET /emails` |
| `cancelEmail` | Cancel scheduled email | `POST /emails/{emailId}/cancel` |
| `createContact` | Create contact | `POST /contacts` |
| `getContact` | Get contact | `GET /contacts/{contactRef}` |
| `updateContact` | Update contact | `PATCH /contacts/{contactRef}` |
| `deleteContact` | Delete contact | `DELETE /contacts/{contactRef}` |
| `listContacts` | List contacts | `GET /contacts` |
| `listSegments` | List segments | `GET /segments` |
| `createBroadcast` | Create broadcast | `POST /broadcasts` |
| `sendBroadcast` | Send broadcast | `POST /broadcasts/{broadcastId}/send` |
| `listTemplates` | List templates | `GET /templates` |
| `listDomains` | List domains | `GET /domains` |
| `verifyDomain` | Verify domain | `POST /domains/{domainId}/verify` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `from` | text | `sendEmail` (required), `createBroadcast` (required) | Sender, such as Acme <hello@example.com>. The domain must be verified. |
| `to` | text | `sendEmail` (required) | Recipient addresses. Comma-separated or a JSON array. |
| `subject` | text | `sendEmail` (required), `createBroadcast` (required) | Email subject. |
| `html` | code-editor | `sendEmail`, `createBroadcast` | HTML version of the email. |
| `text` | textarea | `sendEmail`, `createBroadcast` | Plain text version of the email. |
| `cc` | text | `sendEmail` | CC addresses. Comma-separated or a JSON array. |
| `bcc` | text | `sendEmail` | BCC addresses. Comma-separated or a JSON array. |
| `replyTo` | text | `sendEmail` | Reply-to addresses. Comma-separated or a JSON array. |
| `scheduledAt` | text | `sendEmail`, `sendBroadcast` | When to send, in ISO 8601 format. |
| `attachments` | json-editor | `sendEmail` | JSON array of objects with filename and either content (Base64) or path (URL). JSON. |
| `additionalFields` | json-editor | `sendEmail`, `listEmails`, `createContact`, `updateContact`, `listContacts`, `listSegments`, `createBroadcast`, `sendBroadcast`, `listTemplates`, `listDomains` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `emails` | json-editor | `sendBatch` (required) | JSON array of up to 100 email objects with from, to, subject and html. JSON. |
| `emailId` | text | `getEmail` (required), `cancelEmail` (required) | ID of the email. |
| `limit` | text | `listEmails`, `listContacts`, `listSegments`, `listTemplates` | Maximum number of results to return. |
| `email` | text | `createContact` (required) | Email address. |
| `firstName` | text | `createContact`, `updateContact` | First name. |
| `lastName` | text | `createContact`, `updateContact` | Last name. |
| `unsubscribed` | select | `createContact`, `updateContact` | Whether the contact is unsubscribed from all broadcasts. `true` or `false`. |
| `contactRef` | text | `getContact` (required), `updateContact` (required), `deleteContact` (required) | ID or email address of the contact. |
| `segmentId` | text | `createBroadcast` (required) | ID of the segment. |
| `broadcastName` | text | `createBroadcast` | Internal name of the broadcast. |
| `broadcastId` | text | `sendBroadcast` (required) | ID of the broadcast. |
| `domainId` | text | `verifyDomain` (required) | ID of the domain. |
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
  "type": "ResendPlugin",
  "name": "resendStep",
  "setting": {
    "action": "sendEmail",
    "apiKey": "{{this.state.envData.RESEND_API_KEY}}",
    "from": "Acme <hello@example.com>",
    "to": "customer@example.com",
    "subject": "Welcome"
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
