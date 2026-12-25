# Skill: Jev (TypeSafe AI) Plugin

**Name:** JevPlugin  
**Version:** 1.0.0  
**npm package:** jev-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/jev-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/jev-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** JevPlugin

---

## Description

Answer yes/no, choice and score questions about text or data with Jev, including a confidence. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Classify a message or record.
- Score content against a rubric.
- Decide which branch of a flow to follow.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Jev API URL. Default: `https://api.typesafe.ai`. |
| `apiKey` | text | yes | Jev API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `ask` (default) | Ask several questions | `POST /v1/systemone` |
| `yesNo` | Ask yes/no question | `POST /v1/systemone` |
| `choose` | Choose one option | `POST /v1/systemone` |
| `listModels` | List models | `GET /v1/models` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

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

## Output shape

`data` is the Jev response. For `yesNo` and `choose` the answer is in `data.answers.answer`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.jevStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.jevStep.output.data}}` — the full result
- `{{this.state.steps.jevStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
