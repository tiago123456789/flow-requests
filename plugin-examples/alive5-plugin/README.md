# Alive5 Plugin

Send SMS messages with Alive5 and list the channels and users that can send them. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-alive5](https://www.npmjs.com/package/n8n-nodes-alive5) (#72). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
Alive5Plugin
```

- npm package: `alive5-plugin-flow-requests`
- CDN (browser): https://unpkg.com/alive5-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/alive5-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `Alive5Plugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Alive5 API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendSms` (default) | Send SMS | `POST /conversations/sms/send` |
| `listChannels` | List channels and users | `GET /objects/channels-and-users/list` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `fromNumber` | text | `sendSms` (required) | Phone number of the channel, in E.164 format. |
| `toNumber` | text | `sendSms` (required) | Recipient phone number in E.164 format, such as +15551234567. |
| `message` | textarea | `sendSms` (required) | Message text to send. |
| `channelId` | text | `sendSms` (required) | ID of the channel. List channels and users returns it. |
| `userId` | text | `sendSms` (required) | ID of the user sending the message. |
| `additionalFields` | json-editor | `sendSms` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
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
  "type": "Alive5Plugin",
  "name": "alive5Step",
  "setting": {
    "action": "sendSms",
    "apiKey": "{{this.state.envData.ALIVE5_API_KEY}}",
    "fromNumber": "{{this.state.steps.previous.output.data.fromNumber}}",
    "toNumber": "{{this.state.steps.previous.output.data.toNumber}}",
    "message": "{{this.state.steps.previous.output.data.message}}",
    "channelId": "{{this.state.steps.previous.output.data.channelId}}",
    "userId": "{{this.state.steps.previous.output.data.userId}}"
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
