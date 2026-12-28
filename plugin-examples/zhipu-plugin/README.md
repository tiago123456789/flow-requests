# Zhipu AI (GLM) Plugin

Generate text, images, video, speech and embeddings with Zhipu GLM models. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-zhipu](https://www.npmjs.com/package/n8n-nodes-zhipu) (#73). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ZhipuPlugin
```

- npm package: `zhipu-plugin-flow-requests`
- CDN (browser): https://unpkg.com/zhipu-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/zhipu-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ZhipuPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Use https://api.z.ai/api/paas/v4 for international accounts. Default: `https://open.bigmodel.cn/api/paas/v4`. |
| `apiKey` | text | yes | Zhipu API key. |

## Actions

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

## Action settings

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
