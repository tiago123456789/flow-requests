# Langfuse Plugin

Fetch managed prompts and read or score LLM traces in Langfuse. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@langfuse/n8n-nodes-langfuse](https://www.npmjs.com/package/@langfuse/n8n-nodes-langfuse) (#21). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
LangfusePlugin
```

- npm package: `langfuse-plugin-flow-requests`
- CDN (browser): https://unpkg.com/langfuse-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/langfuse-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `LangfusePlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Langfuse host. Use https://us.cloud.langfuse.com for the US region. Default: `https://cloud.langfuse.com`. |
| `publicKey` | text | yes | Public key, starting with pk-lf-. |
| `secretKey` | text | yes | Secret key, starting with sk-lf-. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `getPrompt` (default) | Get prompt | `GET /v2/prompts/{promptName}` |
| `listPrompts` | List prompts | `GET /v2/prompts` |
| `createPrompt` | Create prompt version | `POST /v2/prompts` |
| `listObservations` | List trace observations | `GET /v2/observations` |
| `createScore` | Score trace | `POST /scores` |
| `listDatasets` | List datasets | `GET /v2/datasets` |
| `createDatasetItem` | Add dataset item | `POST /dataset-items` |
| `listProjects` | Get project | `GET /projects` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `promptName` | text | `getPrompt` (required), `createPrompt` (required) | Name of the prompt. |
| `promptVersion` | text | `getPrompt` | Version number. |
| `promptLabel` | text | `getPrompt` | Label of the version, such as production. |
| `page` | text | `listPrompts`, `listDatasets` | Page number to return. |
| `limit` | text | `listPrompts`, `listObservations`, `listDatasets` | Maximum number of results to return. |
| `additionalFields` | json-editor | `listPrompts`, `createPrompt`, `listObservations`, `createScore`, `listDatasets`, `createDatasetItem` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `promptText` | textarea | `createPrompt` (required) | Text of the prompt. |
| `labels` | text | `createPrompt` | Labels for the new version. Comma-separated or a JSON array. |
| `traceId` | text | `listObservations`, `createScore` (required) | ID of the trace. |
| `cursor` | text | `listObservations` | Pagination cursor returned by the previous page. |
| `scoreName` | text | `createScore` (required) | Name of the score. |
| `scoreValue` | text | `createScore` (required) | Value of the score. |
| `comment` | text | `createScore` | Comment about the score. |
| `datasetName` | text | `createDatasetItem` (required) | Name of the dataset. |
| `itemInput` | json-editor | `createDatasetItem` (required) | Input of the dataset item. JSON. |
| `expectedOutput` | json-editor | `createDatasetItem` | Expected output of the dataset item. JSON. |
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
  "type": "LangfusePlugin",
  "name": "langfuseStep",
  "setting": {
    "action": "getPrompt",
    "baseUrl": "{{this.state.envData.LANGFUSE_BASE_URL}}",
    "publicKey": "your-publicKey",
    "secretKey": "{{this.state.envData.LANGFUSE_SECRET_KEY}}",
    "promptName": "{{this.state.steps.previous.output.data.promptName}}"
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
