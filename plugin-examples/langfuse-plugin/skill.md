# Skill: Langfuse Plugin

**Name:** LangfusePlugin  
**Version:** 1.0.0  
**npm package:** langfuse-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/langfuse-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/langfuse-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** LangfusePlugin

---

## Description

Fetch managed prompts and read or score LLM traces in Langfuse. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Load a prompt managed in Langfuse before an AI step.
- Add a score to a trace.
- Read the observations of a trace, or add dataset items.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Langfuse host. Use https://us.cloud.langfuse.com for the US region. Default: `https://cloud.langfuse.com`. |
| `publicKey` | text | yes | Public key, starting with pk-lf-. |
| `secretKey` | text | yes | Secret key, starting with sk-lf-. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.langfuseStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.langfuseStep.output.data}}` — the full result
- `{{this.state.steps.langfuseStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
