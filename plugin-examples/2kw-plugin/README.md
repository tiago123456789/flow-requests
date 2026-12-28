# 2kw.ai Plugin

Run 2kw.ai agents, extract structured data, convert documents and transcribe audio. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-2kw](https://www.npmjs.com/package/n8n-nodes-2kw) (#59). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
TwoKwPlugin
```

- npm package: `2kw-plugin-flow-requests`
- CDN (browser): https://unpkg.com/2kw-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/2kw-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `TwoKwPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | 2kw.ai API URL. Default: `https://api.2kw.ai`. |
| `apiKey` | text | yes | 2kw.ai API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `extract` (default) | Extract data | `POST /v1/extractions` |
| `startExtraction` | Start background extraction | `POST /v1/extractions/async` |
| `getExtraction` | Get extraction | `GET /v1/extractions/{extractionId}` |
| `runAgent` | Run agent | `POST /v1/responses` |
| `listAgents` | List agents | `GET /v1/agents` |
| `convertUrl` | Convert document from URL | `POST /v1/convert/source` |
| `transcribe` | Transcribe audio | `POST /v1/audio/transcriptions` |
| `compilePrompt` | Fill in saved prompt | `POST /v1/prompts/{promptId}/compile` |
| `listSchemas` | List extraction schemas | `GET /v1/schemas` |
| `listModels` | List models | `GET /v1/models` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `schemaId` | text | `extract` (required), `startExtraction` (required) | ID of the extraction schema. |
| `model` | text | `extract` (required), `startExtraction` (required), `transcribe` (required) | Model identifier. |
| `inputText` | textarea | `extract` (required), `startExtraction` (required) | Text to extract data from. |
| `additionalFields` | json-editor | `extract`, `startExtraction`, `runAgent`, `listAgents`, `transcribe`, `compilePrompt`, `listSchemas` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `extractionId` | text | `getExtraction` (required) | ID of the extraction. |
| `agentModel` | text | `runAgent` (required) | Agent, such as agent/invoice-helper@production. |
| `agentInput` | textarea | `runAgent` (required) | Message for the agent. |
| `conversation` | text | `runAgent` | Conversation ID, to continue a conversation. |
| `sourceUrl` | text | `convertUrl` (required) | URL of the document. |
| `outputFormats` | text | `convertUrl` | Formats to create, such as md or json. Comma-separated or a JSON array. Default: `md`. |
| `audio` | text | `transcribe` (required) | Audio file. Base64 data URL or http(s) URL. |
| `language` | text | `transcribe` | Language code, such as en or pt_BR. |
| `promptId` | text | `compilePrompt` (required) | ID of the saved prompt. |
| `variables` | json-editor | `compilePrompt` | Values for the prompt variables. JSON. Default: `{}`. |
| `promptLabel` | text | `compilePrompt` | Label of the prompt version. |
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
  "type": "TwoKwPlugin",
  "name": "2kwStep",
  "setting": {
    "action": "extract",
    "baseUrl": "{{this.state.envData.2KW_BASE_URL}}",
    "apiKey": "{{this.state.envData.2KW_API_KEY}}",
    "schemaId": "{{this.state.steps.previous.output.data.schemaId}}",
    "model": "{{this.state.steps.previous.output.data.model}}",
    "inputText": "{{this.state.steps.previous.output.data.inputText}}"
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
