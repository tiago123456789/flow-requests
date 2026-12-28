# Skill: DeepSeek Plugin

**Name:** DeepSeekPlugin  
**Version:** 1.0.0  
**npm package:** deepseek-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/deepseek-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/deepseek-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** DeepSeekPlugin

---

## Description

Generate text and chat completions with DeepSeek models. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Generate, summarize or classify text with DeepSeek.
- Get JSON output from a prompt.
- Complete text or code between two parts.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | DeepSeek API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `chat` (default) | Send prompt | `POST /chat/completions` |
| `chatMessages` | Send conversation | `POST /chat/completions` |
| `chatJson` | Send prompt and get JSON | `POST /chat/completions` |
| `fillInMiddle` | Complete between two texts | `POST /beta/completions` |
| `listModels` | List models | `GET /models` |
| `getBalance` | Get balance | `GET /user/balance` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `model` | text | `chat` (required), `chatMessages` (required), `chatJson` (required), `fillInMiddle` (required) | DeepSeek model. List models returns the current names. Default: `deepseek-chat`. |
| `systemPrompt` | textarea | `chat`, `chatJson` | Optional instructions that set the model's behaviour. |
| `prompt` | textarea | `chat` (required), `chatJson` (required) | Prompt or instruction. |
| `temperature` | text | `chat`, `chatMessages`, `chatJson` | Sampling temperature. Higher values give more varied output. |
| `maxTokens` | text | `chat`, `chatMessages`, `chatJson`, `fillInMiddle` | Maximum number of tokens to generate. |
| `additionalFields` | json-editor | `chat`, `chatMessages`, `chatJson`, `fillInMiddle` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `messages` | json-editor | `chatMessages` (required) | Conversation, such as [{"role":"user","content":"Hi"}]. JSON. |
| `textBefore` | textarea | `fillInMiddle` (required) | Text or code to continue. |
| `suffix` | textarea | `fillInMiddle` | Text that comes after the completion. |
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

- `{{this.state.steps.deepseekStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.deepseekStep.output.data}}` — the full result
- `{{this.state.steps.deepseekStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "DeepSeekPlugin",
  "name": "deepseekStep",
  "setting": {
    "action": "chat",
    "apiKey": "{{this.state.envData.DEEPSEEK_API_KEY}}",
    "model": "deepseek-chat",
    "prompt": "{{this.state.steps.previous.output.data.prompt}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Streaming is not supported, because a step returns one result.
