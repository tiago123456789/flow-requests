# GOWA (Go WhatsApp Web) Plugin

Send WhatsApp messages and manage chats and groups through a self-hosted Go WhatsApp Web MultiDevice server. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@aldinokemal2104/n8n-nodes-gowa](https://www.npmjs.com/package/@aldinokemal2104/n8n-nodes-gowa) (#34). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
GowaPlugin
```

- npm package: `gowa-plugin-flow-requests`
- CDN (browser): https://unpkg.com/gowa-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/gowa-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `GowaPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | URL of your GOWA server. Default: `http://localhost:3000`. |
| `username` | text | no | Basic authentication user, if enabled. |
| `password` | text | no | Basic authentication password, if enabled. |
| `deviceId` | text | no | Device ID, when the server manages several devices. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /send/message` |
| `sendImage` | Send image from URL | `POST /send/image` |
| `sendVideo` | Send video from URL | `POST /send/video` |
| `sendAudio` | Send audio from URL | `POST /send/audio` |
| `sendFile` | Send file | `POST /send/file` |
| `sendLink` | Send link with preview | `POST /send/link` |
| `sendContact` | Send contact | `POST /send/contact` |
| `sendLocation` | Send location | `POST /send/location` |
| `sendPoll` | Send poll | `POST /send/poll` |
| `reactToMessage` | React to a message | `POST /message/{messageId}/reaction` |
| `markRead` | Mark message as read | `POST /message/{messageId}/read` |
| `revokeMessage` | Delete message for everyone | `POST /message/{messageId}/revoke` |
| `checkNumber` | Check number on WhatsApp | `GET /user/check` |
| `getUserInfo` | Get user info | `GET /user/info` |
| `listGroups` | List my groups | `GET /user/my/groups` |
| `createGroup` | Create group | `POST /group` |
| `addParticipants` | Add group participants | `POST /group/participants` |
| `listChats` | List chats | `GET /chats` |
| `listMessages` | List messages of a chat | `GET /chat/{chatJid}/messages` |
| `listDevices` | List devices | `GET /devices` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `recipient` | text | `sendText` (required), `sendImage` (required), `sendVideo` (required), `sendAudio` (required), `sendFile` (required), `sendLink` (required), `sendContact` (required), `sendLocation` (required), `sendPoll` (required), `reactToMessage` (required), `markRead` (required), `revokeMessage` (required), `checkNumber` (required), `getUserInfo` (required) | Phone number with country code, or a full JID such as ...@g.us. |
| `message` | textarea | `sendText` (required) | Message text to send. |
| `replyTo` | text | `sendText` | ID of the message to reply to. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaUrl` | text | `sendImage` (required), `sendVideo` (required), `sendAudio` (required) | Public http(s) URL of the media file. |
| `caption` | textarea | `sendImage`, `sendVideo`, `sendFile`, `sendLink` | Optional caption shown with the media. |
| `viewOnce` | select | `sendImage`, `sendVideo` | Whether the media can be opened only once. `true` or `false`. |
| `file` | text | `sendFile` (required) | File to send. Base64 data URL or http(s) URL. |
| `link` | text | `sendLink` (required) | URL to send with a preview. |
| `contactName` | text | `sendContact` (required) | Name on the contact card. |
| `contactPhone` | text | `sendContact` (required) | Phone number on the contact card. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `question` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `maxAnswer` | text | `sendPoll` | How many choices a person can select. Default: `1`. |
| `messageId` | text | `reactToMessage` (required), `markRead` (required), `revokeMessage` (required) | ID of the message. |
| `emoji` | text | `reactToMessage` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `groupTitle` | text | `createGroup` (required) | Name of the group. |
| `participants` | text | `createGroup` (required), `addParticipants` (required) | Phone numbers of the participants. Comma-separated or a JSON array. |
| `groupJid` | text | `addParticipants` (required) | Group ID ending in @g.us. |
| `limit` | text | `listChats`, `listMessages` | Maximum number of results to return. |
| `offset` | text | `listChats`, `listMessages` | Number of results to skip. |
| `chatJid` | text | `listMessages` (required) | Such as 5511999999999@s.whatsapp.net. |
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
  "type": "GowaPlugin",
  "name": "gowaStep",
  "setting": {
    "action": "sendText",
    "baseUrl": "{{this.state.envData.GOWA_BASE_URL}}",
    "recipient": "{{this.state.steps.previous.output.data.recipient}}",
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
