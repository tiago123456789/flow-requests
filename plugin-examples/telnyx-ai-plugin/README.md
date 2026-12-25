# Telnyx AI Plugin

Use Telnyx AI for chat, speech and voice assistants. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@telnyx/n8n-nodes-telnyx-ai](https://www.npmjs.com/package/@telnyx/n8n-nodes-telnyx-ai) (#84). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
TelnyxAiPlugin
```

- npm package: `telnyx-ai-plugin-flow-requests`
- CDN (browser): https://unpkg.com/telnyx-ai-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/telnyx-ai-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `TelnyxAiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Telnyx API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `chat` (default) | Send prompt | `POST /ai/chat/completions` |
| `chatMessages` | Send conversation | `POST /ai/chat/completions` |
| `summarizeFile` | Summarize stored file | `POST /ai/summarize` |
| `textToSpeech` | Text to speech | `POST /text-to-speech/speech` |
| `listVoices` | List voices | `GET /text-to-speech/voices` |
| `transcribe` | Transcribe audio | `POST /ai/audio/transcriptions` |
| `listModels` | List models | `GET /ai/models` |
| `listAssistants` | List assistants | `GET /ai/assistants` |
| `getAssistant` | Get assistant | `GET /ai/assistants/{assistantId}` |
| `scheduleEvent` | Schedule assistant call or SMS | `POST /ai/assistants/{assistantId}/scheduled_events` |
| `cancelEvent` | Cancel scheduled event | `DELETE /ai/assistants/{assistantId}/scheduled_events/{eventId}` |
| `listConversations` | List conversations | `GET /ai/conversations` |
| `getConversationMessages` | Get conversation messages | `GET /ai/conversations/{conversationId}/messages` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `model` | text | `chat` (required), `chatMessages` (required) | Model identifier. |
| `systemPrompt` | textarea | `chat` | Optional instructions that set the model's behaviour. |
| `prompt` | textarea | `chat` (required) | Prompt or instruction. |
| `temperature` | text | `chat`, `chatMessages` | Sampling temperature. Higher values give more varied output. |
| `maxTokens` | text | `chat`, `chatMessages` | Maximum number of tokens to generate. |
| `additionalFields` | json-editor | `chat`, `chatMessages`, `summarizeFile`, `textToSpeech`, `listVoices`, `transcribe`, `listAssistants`, `scheduleEvent`, `listConversations`, `getConversationMessages` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `messages` | json-editor | `chatMessages` (required) | Conversation, such as [{"role":"user","content":"Hi"}]. JSON. |
| `bucket` | text | `summarizeFile` (required) | Telnyx storage bucket. |
| `fileName` | text | `summarizeFile` (required) | File name including the extension. |
| `speechText` | textarea | `textToSpeech` (required) | Text to speak. |
| `voice` | text | `textToSpeech` (required) | Voice, such as Telnyx.NaturalHD.astra. |
| `audio` | text | `transcribe` (required) | Audio file. Base64 data URL or http(s) URL. |
| `speechModel` | text | `transcribe` (required) | Transcription model. Default: `distil-whisper/distil-large-v2`. |
| `assistantId` | text | `getAssistant` (required), `scheduleEvent` (required), `cancelEvent` (required) | ID of the assistant. |
| `channel` | select | `scheduleEvent` | How the assistant contacts the person. One of `phone_call`, `sms_chat`. Default: `phone_call`. |
| `targetNumber` | text | `scheduleEvent` (required) | Phone number of the person, in E.164 format. |
| `fromNumber` | text | `scheduleEvent` (required) | Telnyx number of the assistant, in E.164 format. |
| `scheduledAt` | text | `scheduleEvent` (required) | When to start, in ISO 8601 format. |
| `eventId` | text | `cancelEvent` (required) | ID of the scheduled event. |
| `conversationId` | text | `getConversationMessages` (required) | ID of the conversation. |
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
  "type": "TelnyxAiPlugin",
  "name": "telnyxAiStep",
  "setting": {
    "action": "chat",
    "apiKey": "{{this.state.envData.TELNYX_AI_API_KEY}}",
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
