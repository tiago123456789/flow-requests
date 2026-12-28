# Evolution API Plugin

Send WhatsApp messages and manage instances, chats and groups through a self-hosted Evolution API v2 server. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community nodes [n8n-nodes-evolution-api](https://www.npmjs.com/package/n8n-nodes-evolution-api) (#1), [n8n-nodes-evolution](https://www.npmjs.com/package/n8n-nodes-evolution) (#91). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
EvolutionApiPlugin
```

- npm package: `evolution-api-plugin-flow-requests`
- CDN (browser): https://unpkg.com/evolution-api-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/evolution-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `EvolutionApiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | URL of your Evolution API server, without a trailing path. |
| `apiKey` | text | yes | Global or instance API key. |
| `instanceName` | text | no | Instance name. Needed by every action except listing or creating instances. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /message/sendText/{instanceName}` |
| `sendMedia` | Send image, video or document | `POST /message/sendMedia/{instanceName}` |
| `sendAudio` | Send voice message | `POST /message/sendWhatsAppAudio/{instanceName}` |
| `sendLocation` | Send location | `POST /message/sendLocation/{instanceName}` |
| `sendContact` | Send contacts | `POST /message/sendContact/{instanceName}` |
| `sendPoll` | Send poll | `POST /message/sendPoll/{instanceName}` |
| `sendReaction` | React to a message | `POST /message/sendReaction/{instanceName}` |
| `checkNumbers` | Check numbers on WhatsApp | `POST /chat/whatsappNumbers/{instanceName}` |
| `findMessages` | Find messages | `POST /chat/findMessages/{instanceName}` |
| `findChats` | List chats | `POST /chat/findChats/{instanceName}` |
| `findContacts` | Find contacts | `POST /chat/findContacts/{instanceName}` |
| `listGroups` | List groups | `GET /group/fetchAllGroups/{instanceName}` |
| `createGroup` | Create group | `POST /group/create/{instanceName}` |
| `updateParticipants` | Change group participants | `POST /group/updateParticipant/{instanceName}` |
| `listInstances` | List instances | `GET /instance/fetchInstances` |
| `createInstance` | Create instance | `POST /instance/create` |
| `connectInstance` | Connect instance (QR code) | `GET /instance/connect/{instanceName}` |
| `connectionState` | Get connection state | `GET /instance/connectionState/{instanceName}` |
| `setWebhook` | Set webhook | `POST /webhook/set/{instanceName}` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `number` | text | `sendText` (required), `sendMedia` (required), `sendAudio` (required), `sendLocation` (required), `sendContact` (required), `sendPoll` (required) | Phone number with country code, or a group JID ending in @g.us. |
| `message` | textarea | `sendText` (required) | Message text to send. |
| `delay` | text | `sendText`, `sendMedia`, `sendAudio` | Milliseconds to show 'typing' before sending. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaType` | select | `sendMedia` (required) | Type of media being sent. One of `image`, `video`, `document`. |
| `media` | text | `sendMedia` (required) | Public URL or Base64 content of the file. |
| `mimeType` | text | `sendMedia` | MIME type, such as image/png. |
| `fileName` | text | `sendMedia` | File name including the extension. |
| `caption` | textarea | `sendMedia` | Optional caption shown with the media. |
| `audio` | text | `sendAudio` (required) | Public URL or Base64 content of the audio. |
| `placeName` | text | `sendLocation` (required) | Name of the place. |
| `address` | text | `sendLocation` (required) | Address text. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `contacts` | json-editor | `sendContact` (required) | JSON array of objects with fullName, wuid and phoneNumber. JSON. |
| `pollTitle` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `selectableCount` | text | `sendPoll` | How many choices a person can select. Default: `1`. |
| `chatJid` | text | `sendReaction` (required) | Chat JID, such as 5511999999999@s.whatsapp.net. |
| `messageId` | text | `sendReaction` (required) | ID of the message. |
| `fromMe` | select | `sendReaction` (required) | Whether this account sent the message. `true` or `false`. |
| `emoji` | text | `sendReaction` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `numbers` | text | `checkNumbers` (required) | Phone numbers to check. Comma-separated or a JSON array. |
| `where` | json-editor | `findMessages`, `findContacts` | Evolution API filter, such as {"key":{"remoteJid":"..."}}. JSON. |
| `getParticipants` | select | `listGroups` (required) | Whether to include group participants. One of `true`, `false`. Default: `false`. |
| `groupSubject` | text | `createGroup` (required) | Group name. |
| `participants` | text | `createGroup` (required), `updateParticipants` (required) | Phone numbers of the participants. Comma-separated or a JSON array. |
| `description` | textarea | `createGroup` | Description text. |
| `groupJid` | text | `updateParticipants` (required) | Group ID ending in @g.us. |
| `participantAction` | select | `updateParticipants` (required) | Change to apply to the participants. One of `add`, `remove`, `promote`, `demote`. |
| `newInstanceName` | text | `createInstance` (required) | Name for the new instance. |
| `integration` | select | `createInstance` (required) | WhatsApp integration type. One of `WHATSAPP-BAILEYS`, `WHATSAPP-BUSINESS`. Default: `WHATSAPP-BAILEYS`. |
| `qrcode` | select | `createInstance` | Whether to return a QR code right away. `true` or `false`. |
| `webhook` | json-editor | `setWebhook` (required) | Webhook settings, such as {"enabled":true,"url":"https://...","events":["MESSAGES_UPSERT"]}. JSON. |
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
  "type": "EvolutionApiPlugin",
  "name": "evolutionApiStep",
  "setting": {
    "action": "sendText",
    "baseUrl": "{{this.state.envData.EVOLUTION_API_BASE_URL}}",
    "apiKey": "{{this.state.envData.EVOLUTION_API_API_KEY}}",
    "instanceName": "{{this.state.steps.previous.output.data.instanceName}}",
    "number": "5511999999999",
    "message": "Your order has shipped."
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
