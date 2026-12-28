# Evolution Go Plugin

Send WhatsApp messages and manage instances and groups through an Evolution Go server. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community nodes [n8n-nodes-evolution-go](https://www.npmjs.com/package/n8n-nodes-evolution-go) (#20), [n8n-nodes-evo-go](https://www.npmjs.com/package/n8n-nodes-evo-go) (#53). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
EvolutionGoPlugin
```

- npm package: `evolution-go-plugin-flow-requests`
- CDN (browser): https://unpkg.com/evolution-go-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/evolution-go-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `EvolutionGoPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | URL of your Evolution Go server. |
| `apiKey` | text | yes | Instance token for messages, users and groups. Use the global key to create, list or delete instances. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /send/text` |
| `sendMedia` | Send image, video, audio or document | `POST /send/media` |
| `sendLink` | Send link with preview | `POST /send/link` |
| `sendLocation` | Send location | `POST /send/location` |
| `sendContact` | Send contact | `POST /send/contact` |
| `sendPoll` | Send poll | `POST /send/poll` |
| `reactToMessage` | React to a message | `POST /message/react` |
| `markRead` | Mark messages as read | `POST /message/markread` |
| `editMessage` | Edit message | `POST /message/edit` |
| `deleteMessage` | Delete message | `POST /message/delete` |
| `sendPresence` | Show typing | `POST /message/presence` |
| `checkNumbers` | Check numbers on WhatsApp | `POST /user/check` |
| `getUserInfo` | Get user info | `POST /user/info` |
| `listGroups` | List groups | `GET /group/list` |
| `createGroup` | Create group | `POST /group/create` |
| `updateParticipants` | Change group participants | `POST /group/participant` |
| `listInstances` | List instances (global key) | `GET /instance/all` |
| `createInstance` | Create instance (global key) | `POST /instance/create` |
| `deleteInstance` | Delete instance (global key) | `DELETE /instance/delete/{instanceId}` |
| `connectInstance` | Connect instance | `POST /instance/connect` |
| `getQrCode` | Get QR code | `GET /instance/qr` |
| `getStatus` | Get connection status | `GET /instance/status` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `number` | text | `sendText` (required), `sendMedia` (required), `sendLink` (required), `sendLocation` (required), `sendContact` (required), `sendPoll` (required), `reactToMessage` (required), `markRead` (required), `sendPresence` (required) | Phone number with country code, or a group JID. |
| `message` | textarea | `sendText` (required), `sendLink` (required), `editMessage` (required) | Message text to send. |
| `delay` | text | `sendText`, `sendMedia`, `sendLink`, `sendLocation`, `sendContact`, `sendPoll` | Milliseconds to wait, showing 'typing', before sending. |
| `additionalFields` | json-editor | `sendText`, `sendMedia`, `sendLink`, `sendLocation`, `sendContact`, `sendPoll`, `reactToMessage`, `markRead`, `editMessage`, `deleteMessage`, `sendPresence`, `checkNumbers`, `getUserInfo`, `createGroup`, `updateParticipants`, `createInstance`, `connectInstance` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaType` | select | `sendMedia` (required) | Type of media being sent. One of `image`, `video`, `audio`, `document`. |
| `mediaUrl` | text | `sendMedia` (required) | Public http(s) URL of the media file. |
| `caption` | textarea | `sendMedia` | Optional caption shown with the media. |
| `fileName` | text | `sendMedia` | File name including the extension. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `address` | text | `sendLocation` | Address text. |
| `contactName` | text | `sendContact` (required) | Full name on the contact card. |
| `contactPhone` | text | `sendContact` (required) | Phone number on the contact card. |
| `question` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `maxAnswer` | text | `sendPoll` | How many choices a person can select. Default: `1`. |
| `messageId` | text | `reactToMessage` (required), `editMessage` (required), `deleteMessage` (required) | ID of the message. |
| `emoji` | text | `reactToMessage` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `messageIds` | text | `markRead` (required) | IDs of the messages. Comma-separated or a JSON array. |
| `chat` | text | `editMessage` (required), `deleteMessage` (required) | Chat JID or phone number. |
| `presenceState` | select | `sendPresence` (required) | Presence to show. One of `composing`, `paused`. |
| `numbers` | text | `checkNumbers` (required), `getUserInfo` (required) | Phone numbers. Comma-separated or a JSON array. |
| `groupName` | text | `createGroup` (required) | Name of the group. |
| `participants` | text | `createGroup` (required), `updateParticipants` (required) | Phone numbers of the participants. Comma-separated or a JSON array. |
| `groupJid` | text | `updateParticipants` (required) | Group ID ending in @g.us. |
| `participantAction` | select | `updateParticipants` (required) | Change to apply to the participants. One of `add`, `remove`, `promote`, `demote`. |
| `newInstanceName` | text | `createInstance` (required) | Name for the new instance. |
| `instanceToken` | text | `createInstance` (required) | Token for the new instance. |
| `instanceId` | text | `deleteInstance` (required) | ID of the instance. |
| `events` | text | `connectInstance` | Events to receive, such as MESSAGE or ALL. Comma-separated or a JSON array. Default: `ALL`. |
| `webhookUrl` | text | `connectInstance` | Public URL that receives event notifications. |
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
  "type": "EvolutionGoPlugin",
  "name": "evolutionGoStep",
  "setting": {
    "action": "sendText",
    "baseUrl": "{{this.state.envData.EVOLUTION_GO_BASE_URL}}",
    "apiKey": "{{this.state.envData.EVOLUTION_GO_API_KEY}}",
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

See `skill.md` for the machine-readable description used by AI agents.
