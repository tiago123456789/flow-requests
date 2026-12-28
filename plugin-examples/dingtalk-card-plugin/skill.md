# Skill: DingTalk Card Plugin

**Name:** DingTalkCardPlugin  
**Version:** 1.0.0  
**npm package:** dingtalk-card-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/dingtalk-card-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/dingtalk-card-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** DingTalkCardPlugin

---

## Description

Create, update and stream DingTalk interactive cards. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Send an interactive card to a DingTalk chat.
- Update a card when a process changes state.
- Stream generated text into a card.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `appKey` | text | yes | App key (client ID) of your DingTalk app. |
| `appSecret` | text | yes | App secret (client secret) of your DingTalk app. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `sendCard` (default) | Create and deliver card | `POST /v1.0/card/instances/createAndDeliver` |
| `updateCard` | Update card | `PUT /v1.0/card/instances` |
| `streamCard` | Stream text into card | `PUT /v1.0/card/streaming` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `deliveryModel` | json-editor | `sendCard` (required) | Models for the space, such as {"imGroupOpenSpaceModel":{},"imGroupOpenDeliverModel":{"robotCode":"..."}}. JSON. |
| `outTrackId` | text | `sendCard` (required), `updateCard` (required), `streamCard` (required) | Your own unique ID for this card. |
| `cardTemplateId` | text | `sendCard` (required) | ID of the card template. |
| `openSpaceId` | text | `sendCard` (required) | Where to deliver the card, such as dtv1.card//IM_GROUP.cidXXXX. |
| `cardParams` | json-editor | `sendCard` (required), `updateCard` (required) | Object with the card variables. Every value must be a string. JSON. |
| `additionalFields` | json-editor | `sendCard`, `updateCard`, `streamCard` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `streamKey` | text | `streamCard` (required) | Name of the card variable to stream into. |
| `guid` | text | `streamCard` (required) | Unique ID of this update, used to ignore repeats. |
| `content` | textarea | `streamCard` (required) | Text to write into the card. |
| `isFull` | select | `streamCard` | Whether the content replaces the current text. `true` or `false`. Default: `true`. |
| `isFinalize` | select | `streamCard` | Whether this is the last update. `true` or `false`. Default: `false`. |
| `isError` | select | `streamCard` | Whether to mark the stream as failed. `true` or `false`. Default: `false`. |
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

- `{{this.state.steps.dingtalkCardStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.dingtalkCardStep.output.data}}` — the full result
- `{{this.state.steps.dingtalkCardStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "DingTalkCardPlugin",
  "name": "dingtalkCardStep",
  "setting": {
    "action": "sendCard",
    "appKey": "your-appKey",
    "appSecret": "{{this.state.envData.DINGTALK_CARD_APP_SECRET}}",
    "deliveryModel": "{{this.state.steps.previous.output.data.deliveryModel}}",
    "outTrackId": "{{this.state.steps.previous.output.data.outTrackId}}",
    "cardTemplateId": "{{this.state.steps.previous.output.data.cardTemplateId}}",
    "openSpaceId": "{{this.state.steps.previous.output.data.openSpaceId}}",
    "cardParams": "{{this.state.steps.previous.output.data.cardParams}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
