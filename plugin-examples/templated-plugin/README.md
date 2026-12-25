# Templated Plugin

Create images, PDFs and videos from Templated.io templates. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-templated](https://www.npmjs.com/package/n8n-nodes-templated) (#35). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
TemplatedPlugin
```

- npm package: `templated-plugin-flow-requests`
- CDN (browser): https://unpkg.com/templated-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/templated-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `TemplatedPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Templated API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `render` (default) | Create render | `POST /render` |
| `getRender` | Get render | `GET /render/{renderId}` |
| `mergeRenders` | Merge renders into PDF | `POST /render/merge` |
| `listTemplates` | List templates | `GET /templates` |
| `getTemplate` | Get template | `GET /template/{designId}` |
| `getLayers` | List template layers | `GET /template/{designId}/layers` |
| `listRenders` | List renders of a template | `GET /template/{designId}/renders` |
| `cloneTemplate` | Copy template | `POST /template/{designId}/clone` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `designId` | text | `render` (required), `getTemplate` (required), `getLayers` (required), `listRenders` (required), `cloneTemplate` (required) | ID of the template. |
| `renderFormat` | select | `render` | File format. One of `jpg`, `png`, `webp`, `pdf`, `mp4`. Default: `jpg`. |
| `layers` | json-editor | `render` | Changes by layer name, such as {"title":{"text":"Hello"}}. JSON. |
| `transparent` | select | `render` | Whether the background is transparent (PNG only). `true` or `false`. |
| `webhookUrl` | text | `render` | Public URL that receives event notifications. |
| `additionalFields` | json-editor | `render`, `mergeRenders`, `listTemplates`, `listRenders`, `cloneTemplate` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `renderId` | text | `getRender` (required) | ID of the render. |
| `renderIds` | text | `mergeRenders` (required) | Render IDs to merge, in order. Comma-separated or a JSON array. |
| `query` | text | `listTemplates` | Search text. |
| `page` | text | `listTemplates` | Page number to return. |
| `limit` | text | `listTemplates` | Maximum number of results to return. |
| `newName` | text | `cloneTemplate` | Name of the copy. |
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
  "type": "TemplatedPlugin",
  "name": "templatedStep",
  "setting": {
    "action": "render",
    "apiKey": "{{this.state.envData.TEMPLATED_API_KEY}}",
    "designId": "{{this.state.steps.previous.output.data.designId}}"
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
