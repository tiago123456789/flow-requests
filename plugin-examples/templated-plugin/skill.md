# Skill: Templated Plugin

**Name:** TemplatedPlugin  
**Version:** 1.0.0  
**npm package:** templated-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/templated-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/templated-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** TemplatedPlugin

---

## Description

Create images, PDFs and videos from Templated.io templates. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a social image or certificate from a template.
- Merge several renders into one PDF.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Templated API key. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.templatedStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.templatedStep.output.data}}` — the full result
- `{{this.state.steps.templatedStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
