# Skill: Alive5 Plugin

**Name:** Alive5Plugin  
**Version:** 1.0.0  
**npm package:** alive5-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/alive5-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/alive5-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** Alive5Plugin

---

## Description

Send SMS messages with Alive5 and list the channels and users that can send them. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send an SMS through an Alive5 channel.
- Find the channel and user IDs of an Alive5 account.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Alive5 API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `sendSms` (default) | Send SMS | `POST /conversations/sms/send` |
| `listChannels` | List channels and users | `GET /objects/channels-and-users/list` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.alive5Step.output.ok}}` — whether the action succeeded
- `{{this.state.steps.alive5Step.output.data}}` — the full result
- `{{this.state.steps.alive5Step.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
