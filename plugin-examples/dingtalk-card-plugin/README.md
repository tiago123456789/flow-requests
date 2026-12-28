# DingTalk Card Plugin

Create, update and stream DingTalk interactive cards. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-dingtalk-card](https://www.npmjs.com/package/n8n-nodes-dingtalk-card) (#78). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
DingTalkCardPlugin
```

- npm package: `dingtalk-card-plugin-flow-requests`
- CDN (browser): https://unpkg.com/dingtalk-card-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/dingtalk-card-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `DingTalkCardPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `appKey` | text | yes | App key (client ID) of your DingTalk app. |
| `appSecret` | text | yes | App secret (client secret) of your DingTalk app. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendCard` (default) | Create and deliver card | `POST /v1.0/card/instances/createAndDeliver` |
| `updateCard` | Update card | `PUT /v1.0/card/instances` |
| `streamCard` | Stream text into card | `PUT /v1.0/card/streaming` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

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
