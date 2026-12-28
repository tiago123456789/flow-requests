# Z-API Plugin

Send WhatsApp messages with Z-API. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-zapi](https://www.npmjs.com/package/n8n-nodes-zapi) (#89). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ZApiPlugin
```

- npm package: `z-api-plugin-flow-requests`
- CDN (browser): https://unpkg.com/z-api-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/z-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ZApiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `instanceId` | text | yes | ID of the Z-API instance. |
| `instanceToken` | text | yes | Token of the Z-API instance. |
| `clientToken` | text | no | Account security token. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `sendText` (default) | Send text message | `POST /send-text` |
| `sendImage` | Send image | `POST /send-image` |
| `sendVideo` | Send video | `POST /send-video` |
| `sendAudio` | Send audio | `POST /send-audio` |
| `sendDocument` | Send document | `POST /send-document/{extension}` |
| `sendSticker` | Send sticker | `POST /send-sticker` |
| `sendGif` | Send GIF | `POST /send-gif` |
| `sendLocation` | Send location | `POST /send-location` |
| `sendOptionList` | Send option list | `POST /send-option-list` |
| `checkNumber` | Check number on WhatsApp | `GET /phone-exists/{phone}` |
| `getStatus` | Get instance status | `GET /status` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `phone` | text | `sendText` (required), `sendImage` (required), `sendVideo` (required), `sendAudio` (required), `sendDocument` (required), `sendSticker` (required), `sendGif` (required), `sendLocation` (required), `sendOptionList` (required), `checkNumber` (required) | Phone number with country code, digits only, or a group ID. |
| `message` | textarea | `sendText` (required), `sendOptionList` (required) | Message text to send. |
| `delayMessage` | text | `sendText`, `sendImage`, `sendVideo`, `sendAudio`, `sendDocument` | Seconds to wait before sending, from 1 to 15. |
| `additionalFields` | json-editor | `sendText`, `sendImage`, `sendVideo`, `sendAudio`, `sendDocument`, `sendSticker`, `sendGif`, `sendLocation`, `sendOptionList` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `media` | text | `sendImage` (required), `sendVideo` (required), `sendAudio` (required), `sendDocument` (required), `sendSticker` (required), `sendGif` (required) | Public URL or Base64 data URL of the file. |
| `caption` | textarea | `sendImage`, `sendVideo`, `sendDocument` | Optional caption shown with the media. |
| `viewOnce` | select | `sendImage`, `sendVideo`, `sendAudio` | Whether the media can be opened only once. `true` or `false`. |
| `extension` | text | `sendDocument` (required) | File extension, such as pdf. |
| `fileName` | text | `sendDocument` | File name including the extension. |
| `title` | text | `sendLocation` (required) | Title to show or save. |
| `address` | text | `sendLocation` (required) | Address text. |
| `latitude` | text | `sendLocation` (required) | Latitude in decimal degrees. |
| `longitude` | text | `sendLocation` (required) | Longitude in decimal degrees. |
| `optionTitle` | text | `sendOptionList` (required) | Title of the option list. |
| `buttonLabel` | text | `sendOptionList` (required) | Text of the button that opens the list. |
| `options` | json-editor | `sendOptionList` (required) | JSON array of objects with id, title and description. JSON. |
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
  "type": "ZApiPlugin",
  "name": "zApiStep",
  "setting": {
    "action": "sendText",
    "instanceId": "your-instanceId",
    "instanceToken": "{{this.state.envData.Z_API_INSTANCE_TOKEN}}",
    "phone": "{{this.state.steps.previous.output.data.phone}}",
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
