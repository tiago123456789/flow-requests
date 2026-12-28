# Browser Use Plugin

Let an AI agent complete tasks in a cloud browser with Browser Use. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-browser-use](https://www.npmjs.com/package/n8n-nodes-browser-use) (#100). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
BrowserUsePlugin
```

- npm package: `browser-use-plugin-flow-requests`
- CDN (browser): https://unpkg.com/browser-use-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/browser-use-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `BrowserUsePlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Browser Use Cloud API key, starting with bu_. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `runTask` (default) | Start task | `POST /tasks` |
| `getTask` | Get task | `GET /tasks/{browserTaskId}` |
| `getTaskStatus` | Get task status | `GET /tasks/{browserTaskId}/status` |
| `stopTask` | Stop task | `PATCH /tasks/{browserTaskId}` |
| `listTasks` | List tasks | `GET /tasks` |
| `listSessions` | List sessions | `GET /sessions` |
| `stopSession` | Stop session | `PATCH /sessions/{sessionId}` |
| `getAccount` | Get account | `GET /billing/account` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `task` | textarea | `runTask` (required) | What the agent should do. |
| `startUrl` | text | `runTask` | Page to open first. |
| `maxSteps` | text | `runTask` | Maximum number of steps. |
| `llm` | text | `runTask` | Model that drives the agent. |
| `structuredOutput` | code-editor | `runTask` | JSON Schema, as text, of the result. |
| `allowedDomains` | text | `runTask` | Only domains the agent may visit. Comma-separated or a JSON array. |
| `sessionId` | text | `runTask`, `stopSession` (required) | ID of the browser session. |
| `additionalFields` | json-editor | `runTask`, `listTasks`, `listSessions` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `browserTaskId` | text | `getTask` (required), `getTaskStatus` (required), `stopTask` (required) | ID of the task. |
| `taskChange` | select | `stopTask` (required) | What to do with the task. One of `stop`, `stop_task_and_session`. |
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
  "type": "BrowserUsePlugin",
  "name": "browserUseStep",
  "setting": {
    "action": "runTask",
    "apiKey": "{{this.state.envData.BROWSER_USE_API_KEY}}",
    "task": "{{this.state.steps.previous.output.data.task}}"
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
- The n8n node calls API v1, which Browser Use has shut down. This plugin uses API v2.

See `skill.md` for the machine-readable description used by AI agents.
