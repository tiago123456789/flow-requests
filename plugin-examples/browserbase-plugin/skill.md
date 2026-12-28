# Skill: Browserbase Plugin

**Name:** BrowserbasePlugin  
**Version:** 1.0.0  
**npm package:** browserbase-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/browserbase-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/browserbase-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** BrowserbasePlugin

---

## Description

Control cloud browsers with Browserbase and drive them with AI through Stagehand. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Let an AI agent complete a task in a real browser.
- Extract structured data from a page that needs JavaScript.
- Create, inspect or stop browser sessions.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Browserbase API key. |
| `projectId` | text | no | Browserbase project ID. Needed by Stagehand actions. |
| `modelApiKey` | text | no | Key of the AI provider used by Stagehand actions. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.browserbaseStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.browserbaseStep.output.data}}` — the full result
- `{{this.state.steps.browserbaseStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- AI flow: `startStagehand`, then `navigate`, then `act`, `extract` or `runAgent`, and finally `endStagehand`. Sessions left open keep costing browser time.
