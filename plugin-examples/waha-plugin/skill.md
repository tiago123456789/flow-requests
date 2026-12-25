# Skill: WAHA (WhatsApp HTTP API) Plugin

**Name:** WahaPlugin  
**Version:** 1.0.0  
**npm package:** waha-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/waha-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/waha-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** WahaPlugin

---

## Description

Send WhatsApp messages and manage sessions, chats and groups through a self-hosted WAHA server. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send WhatsApp messages through WAHA.
- Start, stop or inspect a WAHA session.
- Read chats and messages or manage groups.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | URL of your WAHA server. Default: `http://localhost:3000`. |
| `apiKey` | text | no | WAHA API key, if the server requires one. |
| `session` | text | yes | WAHA session to use. Default: `default`. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /api/sendText` |
| `sendImage` | Send image | `POST /api/sendImage` |
| `sendFile` | Send file | `POST /api/sendFile` |
| `sendVoice` | Send voice message | `POST /api/sendVoice` |
| `sendVideo` | Send video | `POST /api/sendVideo` |
| `sendLocation` | Send location | `POST /api/sendLocation` |
| `sendPoll` | Send poll | `POST /api/sendPoll` |
| `sendContacts` | Send contacts | `POST /api/sendContactVcard` |
| `reactToMessage` | React to a message | `PUT /api/reaction` |
| `markSeen` | Mark chat as seen | `POST /api/sendSeen` |
| `startTyping` | Show typing | `POST /api/startTyping` |
| `checkNumber` | Check number on WhatsApp | `GET /api/contacts/check-exists` |
| `listChats` | List chats | `GET /api/{session}/chats` |
| `listMessages` | List messages of a chat | `GET /api/{session}/chats/{chatId}/messages` |
| `listGroups` | List groups | `GET /api/{session}/groups` |
| `createGroup` | Create group | `POST /api/{session}/groups` |
| `addParticipants` | Add group participants | `POST /api/{session}/groups/{groupId}/participants/add` |
| `listSessions` | List sessions | `GET /api/sessions` |
| `getSession` | Get session | `GET /api/sessions/{session}` |
| `startSession` | Start session | `POST /api/sessions/{session}/start` |
| `stopSession` | Stop session | `POST /api/sessions/{session}/stop` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `chatId` | text | `sendText` (required), `sendImage` (required), `sendFile` (required), `sendVoice` (required), `sendVideo` (required), `sendLocation` (required), `sendPoll` (required), `sendContacts` (required), `markSeen` (required), `startTyping` (required), `listMessages` (required) | Such as 5511999999999@c.us for a person or ...@g.us for a group. |
| `message` | textarea | `sendText` (required) | Message text to send. |
| `replyTo` | text | `sendText` | ID of the message to reply to. |
| `additionalFields` | json-editor | `sendText`, `sendImage`, `sendFile`, `sendVoice`, `sendVideo`, `sendLocation`, `sendPoll`, `sendContacts`, `reactToMessage`, `markSeen`, `startTyping`, `checkNumber`, `listChats`, `listMessages`, `listGroups`, `createGroup`, `addParticipants`, `listSessions` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `mediaUrl` | text | `sendImage` (required), `sendFile` (required), `sendVoice` (required), `sendVideo` (required) | Public http(s) URL of the media file. |
| `mimeType` | text | `sendImage`, `sendFile`, `sendVoice`, `sendVideo` | MIME type of the file, such as image/png. |
| `fileName` | text | `sendImage`, `sendFile` | File name including the extension. |
| `caption` | textarea | `sendImage`, `sendFile`, `sendVideo` | Optional caption shown with the media. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `title` | text | `sendLocation` (required) | Title to show or save. |
| `question` | text | `sendPoll` (required) | Poll question. |
| `pollOptions` | text | `sendPoll` (required) | Poll choices. Comma-separated or a JSON array. |
| `multipleAnswers` | select | `sendPoll` | Whether people can select more than one choice. `true` or `false`. Default: `false`. |
| `contacts` | json-editor | `sendContacts` (required) | JSON array of contact objects with fullName and phoneNumber, or vcard. JSON. |
| `messageId` | text | `reactToMessage` (required), `markSeen` | ID of the message. |
| `emoji` | text | `reactToMessage` (required) | Emoji to react with. Leave the service's empty value to remove a reaction. |
| `phone` | text | `checkNumber` (required) | Phone number with country code, digits only, such as 5511999999999. |
| `limit` | text | `listChats`, `listMessages` (required) | Maximum number of results to return. |
| `offset` | text | `listChats` | Number of results to skip. |
| `groupName` | text | `createGroup` (required) | Name of the group. |
| `participants` | json-editor | `createGroup` (required), `addParticipants` (required) | JSON array such as [{"id":"5511999999999@c.us"}]. JSON. |
| `groupId` | text | `addParticipants` (required) | Group ID ending in @g.us. |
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

- `{{this.state.steps.wahaStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.wahaStep.output.data}}` — the full result
- `{{this.state.steps.wahaStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "WahaPlugin",
  "name": "wahaStep",
  "setting": {
    "action": "sendText",
    "baseUrl": "{{this.state.envData.WAHA_BASE_URL}}",
    "session": "default",
    "chatId": "{{this.state.steps.previous.output.data.chatId}}",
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
