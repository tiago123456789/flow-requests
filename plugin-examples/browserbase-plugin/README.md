# Browserbase Plugin

Control cloud browsers with Browserbase and drive them with AI through Stagehand. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-browserbase](https://www.npmjs.com/package/n8n-nodes-browserbase) (#41). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
BrowserbasePlugin
```

- npm package: `browserbase-plugin-flow-requests`
- CDN (browser): https://unpkg.com/browserbase-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/browserbase-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `BrowserbasePlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Browserbase API key. |
| `projectId` | text | no | Browserbase project ID. Needed by Stagehand actions. |
| `modelApiKey` | text | no | Key of the AI provider used by Stagehand actions. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `fetchPage` (default) | Fetch page | `POST /v1/fetch` |
| `search` | Search the web | `POST /v1/search` |
| `createSession` | Create session | `POST /v1/sessions` |
| `listSessions` | List sessions | `GET /v1/sessions` |
| `getSession` | Get session | `GET /v1/sessions/{sessionId}` |
| `getLiveUrls` | Get session live view URLs | `GET /v1/sessions/{sessionId}/debug` |
| `stopSession` | Stop session | `POST /v1/sessions/{sessionId}` |
| `startStagehand` | Start AI session | `POST /v1/sessions/start` |
| `navigate` | AI session: open page | `POST /v1/sessions/{sessionId}/navigate` |
| `act` | AI session: act on page | `POST /v1/sessions/{sessionId}/act` |
| `extract` | AI session: extract data | `POST /v1/sessions/{sessionId}/extract` |
| `runAgent` | AI session: run agent | `POST /v1/sessions/{sessionId}/agentExecute` |
| `endStagehand` | End AI session | `POST /v1/sessions/{sessionId}/end` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `fetchPage` (required), `navigate` (required) | Page address, starting with https://. |
| `additionalFields` | json-editor | `fetchPage`, `search`, `createSession`, `listSessions`, `startStagehand`, `navigate`, `act`, `extract`, `runAgent`, `endStagehand` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `query` | text | `search` (required) | Search text. |
| `numResults` | text | `search` | Number of results. |
| `keepAlive` | select | `createSession` | Whether the session stays open after disconnecting. `true` or `false`. |
| `region` | text | `createSession`, `startStagehand` | Region that hosts the browser, such as us-west-2. |
| `timeout` | text | `createSession`, `startStagehand` | Session length in seconds. |
| `sessionId` | text | `getSession` (required), `getLiveUrls` (required), `stopSession` (required), `navigate` (required), `act` (required), `extract` (required), `runAgent` (required), `endStagehand` (required) | ID of the session. |
| `modelName` | text | `startStagehand` (required), `runAgent` (required) | AI model, such as anthropic/claude-sonnet-5-6. |
| `instruction` | textarea | `act` (required), `extract` (required), `runAgent` (required) | What to do or extract, in plain language. |
| `schema` | json-editor | `extract` | JSON Schema of the data to return. JSON. |
| `maxSteps` | text | `runAgent` | Maximum number of steps. Default: `20`. |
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
  "type": "BrowserbasePlugin",
  "name": "browserbaseStep",
  "setting": {
    "action": "fetchPage",
    "apiKey": "{{this.state.envData.BROWSERBASE_API_KEY}}",
    "url": "{{this.state.steps.previous.output.data.url}}"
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
- AI flow: `startStagehand`, then `navigate`, then `act`, `extract` or `runAgent`, and finally `endStagehand`. Sessions left open keep costing browser time.

See `skill.md` for the machine-readable description used by AI agents.
