# Skill: StevoManager Plugin

**Name:** StevoManagerPlugin  
**Version:** 1.0.0  
**npm package:** stevomanager-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/stevomanager-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/stevomanager-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** StevoManagerPlugin

---

## Description

Send WhatsApp messages and manage a connected instance through StevoManager. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send WhatsApp messages through a Stevo server.
- Check numbers or contacts.
- Manage WhatsApp groups.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Your Stevo server, such as https://smv2-1.stevo.chat. |
| `apiKey` | text | yes | API key of the instance. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /send/text` |
| `sendMedia` | Send image, video, audio or document | `POST /send/media` |
| `sendLocation` | Send location | `POST /send/location` |
| `sendContact` | Send contact | `POST /send/contact` |
| `sendPoll` | Send poll | `POST /send/poll` |
| `reactToMessage` | React to a message | `POST /message/react` |
| `editMessage` | Edit message | `POST /message/edit` |
| `deleteMessage` | Delete message | `POST /message/delete` |
| `sendPresence` | Show typing or recording | `POST /message/presence` |
| `checkNumbers` | Check numbers on WhatsApp | `POST /user/check` |
| `getUserInfo` | Get user info | `POST /user/info` |
| `listContacts` | List contacts | `GET /user/contacts` |
| `listGroups` | List groups | `GET /group/list` |
| `createGroup` | Create group | `POST /group/create` |
| `updateParticipants` | Change group participants | `POST /group/participant` |
| `getStatus` | Get connection status | `GET /instance/status` |
| `getQrCode` | Get QR code | `GET /instance/qr` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `number` | text | `sendText` (required), `sendMedia` (required), `sendLocation` (required), `sendContact` (required), `sendPoll` (required) | Phone number with country code, or a group JID. |
| `message` | textarea | `sendText` (required), `editMessage` (required) | Message text to send. |
| `delay` | text | `sendText`, `sendMedia`, `sendPresence` | Milliseconds to wait, showing 'typing', before sending. |
| `additionalFields` | json-editor | `sendText`, `sendMedia`, `sendLocation`, `sendContact`, `sendPoll`, `reactToMessage`, `editMessage`, `deleteMessage`, `sendPresence`, `checkNumbers`, `getUserInfo`, `createGroup`, `updateParticipants` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaType` | select | `sendMedia` (required) | Type of media being sent. One of `image`, `video`, `audio`, `document`. |
| `mediaUrl` | text | `sendMedia` (required) | Public http(s) URL of the media file. |
| `fileName` | text | `sendMedia` | File name including the extension. |
| `caption` | textarea | `sendMedia` | Optional caption shown with the media. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `address` | text | `sendLocation` | Address text. |
| `contactName` | text | `sendContact` (required) | Full name on the contact card. |
| `contactPhone` | text | `sendContact` (required) | Phone number on the contact card. |
| `question` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `maxAnswer` | text | `sendPoll` | How many choices a person can select. Default: `1`. |
| `chatJid` | text | `reactToMessage` (required), `editMessage` (required), `deleteMessage` (required), `sendPresence` (required) | Such as 5511999999999@s.whatsapp.net. |
| `messageId` | text | `reactToMessage` (required), `editMessage` (required), `deleteMessage` (required) | ID of the message. |
| `emoji` | text | `reactToMessage` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `presence` | select | `sendPresence` (required) | Presence to show. One of `composing`, `recording`, `paused`. |
| `numbers` | text | `checkNumbers` (required), `getUserInfo` (required) | Phone numbers. Comma-separated or a JSON array. |
| `groupName` | text | `createGroup` (required) | Name of the group. |
| `participants` | text | `createGroup` (required), `updateParticipants` (required) | Phone numbers of the participants. Comma-separated or a JSON array. |
| `groupJid` | text | `updateParticipants` (required) | Group ID ending in @g.us. |
| `participantAction` | select | `updateParticipants` (required) | Change to apply to the participants. One of `add`, `remove`, `promote`, `demote`. |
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

- `{{this.state.steps.stevomanagerStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.stevomanagerStep.output.data}}` — the full result
- `{{this.state.steps.stevomanagerStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "StevoManagerPlugin",
  "name": "stevomanagerStep",
  "setting": {
    "action": "sendText",
    "baseUrl": "{{this.state.envData.STEVOMANAGER_BASE_URL}}",
    "apiKey": "{{this.state.envData.STEVOMANAGER_API_KEY}}",
    "number": "{{this.state.steps.previous.output.data.number}}",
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
