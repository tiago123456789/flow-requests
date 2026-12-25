# Skill: Zhipu AI (GLM) Plugin

**Name:** ZhipuPlugin  
**Version:** 1.0.0  
**npm package:** zhipu-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/zhipu-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/zhipu-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ZhipuPlugin

---

## Description

Generate text, images, video, speech and embeddings with Zhipu GLM models. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Generate text with GLM models.
- Create images or videos from a prompt.
- Convert between text and speech.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Use https://api.z.ai/api/paas/v4 for international accounts. Default: `https://open.bigmodel.cn/api/paas/v4`. |
| `apiKey` | text | yes | Zhipu API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `chat` (default) | Send prompt | `POST /chat/completions` |
| `chatMessages` | Send conversation | `POST /chat/completions` |
| `embeddings` | Create embeddings | `POST /embeddings` |
| `createImage` | Create image | `POST /images/generations` |
| `createVideo` | Create video | `POST /videos/generations` |
| `getResult` | Get background result | `GET /async-result/{taskId}` |
| `textToSpeech` | Text to speech | `POST /audio/speech` |
| `transcribe` | Transcribe audio | `POST /audio/transcriptions` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `model` | text | `chat` (required), `chatMessages` (required), `embeddings` (required), `createImage` (required), `createVideo` (required), `textToSpeech` (required), `transcribe` (required) | Model identifier. |
| `systemPrompt` | textarea | `chat` | Optional instructions that set the model's behaviour. |
| `prompt` | textarea | `chat` (required), `createImage` (required), `createVideo` | Prompt or instruction. |
| `temperature` | text | `chat`, `chatMessages` | Sampling temperature. Higher values give more varied output. |
| `maxTokens` | text | `chat`, `chatMessages` | Maximum number of tokens to generate. |
| `additionalFields` | json-editor | `chat`, `chatMessages`, `embeddings`, `createImage`, `createVideo`, `textToSpeech`, `transcribe` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `messages` | json-editor | `chatMessages` (required) | Conversation, such as [{"role":"user","content":"Hi"}]. JSON. |
| `input` | text | `embeddings` (required) | Texts to embed. Comma-separated or a JSON array. |
| `size` | text | `createImage` | Image size, such as 1024x1024. |
| `imageUrl` | text | `createVideo` | Optional image the video starts from. |
| `taskId` | text | `getResult` (required) | Task ID returned by Create video. |
| `speechText` | textarea | `textToSpeech` (required) | Text to speak. |
| `voice` | text | `textToSpeech` (required) | Name of the voice. |
| `audio` | text | `transcribe` (required) | Audio file. Base64 data URL or http(s) URL. |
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

- `{{this.state.steps.zhipuStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.zhipuStep.output.data}}` — the full result
- `{{this.state.steps.zhipuStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ZhipuPlugin",
  "name": "zhipuStep",
  "setting": {
    "action": "chat",
    "baseUrl": "{{this.state.envData.ZHIPU_BASE_URL}}",
    "apiKey": "{{this.state.envData.ZHIPU_API_KEY}}",
    "model": "{{this.state.steps.previous.output.data.model}}",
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
