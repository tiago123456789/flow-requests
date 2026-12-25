# RyzeAPI Plugin

Send WhatsApp messages and manage instances and chats with RyzeAPI. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-ryze-api](https://www.npmjs.com/package/n8n-nodes-ryze-api) (#50). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
RyzeApiPlugin
```

- npm package: `ryze-api-plugin-flow-requests`
- CDN (browser): https://unpkg.com/ryze-api-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/ryze-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `RyzeApiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `token` | text | yes | RyzeAPI token. |
| `instance` | text | no | Instance name. Needed by every action except listing or creating instances. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /api/message/text/{instance}` |
| `sendMedia` | Send image, video, audio or document | `POST /api/message/media/{instance}` |
| `sendContacts` | Send contacts | `POST /api/message/contact/{instance}` |
| `sendLocation` | Send location | `POST /api/message/location/{instance}` |
| `sendPoll` | Send poll | `POST /api/message/poll/{instance}` |
| `sendPix` | Send Pix key | `POST /api/message/pix/{instance}` |
| `reactToMessage` | React to a message | `POST /api/message/reaction/{instance}` |
| `getHistory` | Get chat history | `POST /api/chat/history/{instance}` |
| `markRead` | Mark message as read | `POST /api/chat/markRead/{instance}` |
| `setPresence` | Show typing or recording | `POST /api/chat/presence/{instance}` |
| `listContacts` | List contacts | `GET /api/chat/contacts/{instance}` |
| `listInstances` | List instances | `GET /api/instance/list` |
| `createInstance` | Create instance | `POST /api/instance/new` |
| `connectInstance` | Connect instance (QR code) | `GET /api/instance/connect/{instance}` |
| `getProfile` | Get account profile | `GET /api/profile/getAccount/{instance}` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `number` | text | `sendText` (required), `sendMedia` (required), `sendContacts` (required), `sendLocation` (required), `sendPoll` (required), `sendPix` (required), `reactToMessage` (required), `getHistory` (required), `markRead`, `setPresence` (required) | Phone number with country code, or a group JID. |
| `message` | textarea | `sendText` (required) | Message text to send. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaType` | select | `sendMedia` (required) | Type of media being sent. One of `image`, `video`, `audio`, `document`. |
| `mediaUrl` | text | `sendMedia` (required) | Public http(s) URL of the media file. |
| `caption` | textarea | `sendMedia` | Optional caption shown with the media. |
| `fileName` | text | `sendMedia` | File name including the extension. |
| `mimeType` | text | `sendMedia` | MIME type of the file. |
| `isVoice` | select | `sendMedia` | Whether to send the audio as a voice message. `true` or `false`. |
| `contacts` | json-editor | `sendContacts` (required) | JSON array of contact objects as described in the RyzeAPI docs. JSON. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `placeName` | text | `sendLocation` (required) | Name of the place. |
| `address` | text | `sendLocation` (required) | Address text. |
| `question` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `maxAnswer` | text | `sendPoll` | How many choices a person can select. |
| `merchantName` | text | `sendPix` (required) | Name shown as the Pix receiver. |
| `pixKeyType` | select | `sendPix` (required) | Pix key type. One of `CPF`, `CNPJ`, `EMAIL`, `PHONE`, `RANDOM`. |
| `pixKey` | text | `sendPix` (required) | Pix key that receives the payment. |
| `messageId` | text | `reactToMessage` (required) | ID of the message. |
| `emoji` | text | `reactToMessage` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `fromMe` | select | `reactToMessage` | Whether this account sent the message. `true` or `false`. |
| `count` | text | `getHistory` | Number of messages to return. |
| `messageIds` | text | `markRead` (required) | ID of the message to mark as read. |
| `presenceState` | text | `setPresence` (required) | Presence to show, such as composing or recording. |
| `duration` | text | `setPresence` | How long to show it, in milliseconds. |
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
  "type": "RyzeApiPlugin",
  "name": "ryzeApiStep",
  "setting": {
    "action": "sendText",
    "token": "{{this.state.envData.RYZE_API_TOKEN}}",
    "instance": "{{this.state.steps.previous.output.data.instance}}",
    "number": "{{this.state.steps.previous.output.data.number}}",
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
- `createInstance` takes its values from `additionalFields`; see the RyzeAPI documentation for the accepted keys.

See `skill.md` for the machine-readable description used by AI agents.
