# Jev (TypeSafe AI) Plugin

Answer yes/no, choice and score questions about text or data with Jev, including a confidence. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-jev](https://www.npmjs.com/package/n8n-nodes-jev) (#38). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
JevPlugin
```

- npm package: `jev-plugin-flow-requests`
- CDN (browser): https://unpkg.com/jev-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/jev-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `JevPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Jev API URL. Default: `https://api.typesafe.ai`. |
| `apiKey` | text | yes | Jev API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `ask` (default) | Ask several questions | `POST /v1/systemone` |
| `yesNo` | Ask yes/no question | `POST /v1/systemone` |
| `choose` | Choose one option | `POST /v1/systemone` |
| `listModels` | List models | `GET /v1/models` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `model` | text | `ask` (required), `yesNo` (required), `choose` (required) | Jev model. List models returns the names. Default: `jev-latest`. |
| `state` | textarea | `ask` (required), `yesNo` (required), `choose` (required) | Content the questions are about. |
| `questions` | json-editor | `ask` (required) | Map of questions, such as {"is_urgent":{"type":"noul","instructions":"Is this urgent?"}}. JSON. |
| `additionalFields` | json-editor | `ask`, `yesNo`, `choose` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `yesNoQuestion` | text | `yesNo` (required) | Yes/no question about the content. |
| `choiceQuestion` | text | `choose` (required) | Question that is answered with one of the choices. |
| `choices` | json-editor | `choose` (required) | Choices with a description, such as {"billing":"Payment problems","other":null}. JSON. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output

`data` is the Jev response. For `yesNo` and `choose` the answer is in `data.answers.answer`.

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
  "type": "JevPlugin",
  "name": "jevStep",
  "setting": {
    "action": "ask",
    "baseUrl": "{{this.state.envData.JEV_BASE_URL}}",
    "apiKey": "{{this.state.envData.JEV_API_KEY}}",
    "model": "jev-latest",
    "state": "{{this.state.steps.previous.output.data.state}}",
    "questions": "{{this.state.steps.previous.output.data.questions}}"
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
