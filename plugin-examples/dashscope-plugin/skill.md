# Skill: DashScope (Alibaba Qwen) Plugin

**Name:** DashScopePlugin  
**Version:** 1.0.0  
**npm package:** dashscope-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/dashscope-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/dashscope-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** DashScopePlugin

---

## Description

Chat with Qwen models and create embeddings through Alibaba Cloud DashScope. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Generate text with Qwen models.
- Describe an image with a Qwen vision model.
- Create embeddings.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Use https://dashscope-intl.aliyuncs.com for international accounts. Default: `https://dashscope.aliyuncs.com`. |
| `apiKey` | text | yes | DashScope API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `chat` (default) | Send prompt | `POST /compatible-mode/v1/chat/completions` |
| `chatMessages` | Send conversation | `POST /compatible-mode/v1/chat/completions` |
| `askAboutImage` | Ask about image | `POST /compatible-mode/v1/chat/completions` |
| `embeddings` | Create embeddings | `POST /compatible-mode/v1/embeddings` |
| `listModels` | List models | `GET /compatible-mode/v1/models` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `model` | text | `chat` (required), `chatMessages` (required) | Model name. Default: `qwen-plus`. |
| `systemPrompt` | textarea | `chat` | Optional instructions that set the model's behaviour. |
| `prompt` | textarea | `chat` (required), `askAboutImage` (required) | Prompt or instruction. |
| `temperature` | text | `chat`, `chatMessages` | Sampling temperature. Higher values give more varied output. |
| `maxTokens` | text | `chat`, `chatMessages` | Maximum number of tokens to generate. |
| `additionalFields` | json-editor | `chat`, `chatMessages`, `askAboutImage`, `embeddings` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `messages` | json-editor | `chatMessages` (required) | Conversation, such as [{"role":"user","content":"Hi"}]. JSON. |
| `visionModel` | text | `askAboutImage` (required) | Vision model name. Default: `qwen-vl-plus`. |
| `imageUrl` | text | `askAboutImage` (required) | Public URL or Base64 data URL of the image. |
| `embeddingModel` | text | `embeddings` (required) | Embedding model name. Default: `text-embedding-v4`. |
| `input` | text | `embeddings` (required) | Texts to embed. Comma-separated or a JSON array. |
| `dimensions` | text | `embeddings` | Number of dimensions. |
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

- `{{this.state.steps.dashscopeStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.dashscopeStep.output.data}}` — the full result
- `{{this.state.steps.dashscopeStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "DashScopePlugin",
  "name": "dashscopeStep",
  "setting": {
    "action": "chat",
    "baseUrl": "{{this.state.envData.DASHSCOPE_BASE_URL}}",
    "apiKey": "{{this.state.envData.DASHSCOPE_API_KEY}}",
    "model": "qwen-plus",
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
