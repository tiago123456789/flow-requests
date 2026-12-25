# Palatine Speech Plugin

Transcribe audio, separate speakers, detect sentiment and summarize with Palatine Speech. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-palatine-speech](https://www.npmjs.com/package/n8n-nodes-palatine-speech) (#5). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PalatineSpeechPlugin
```

- npm package: `palatine-speech-plugin-flow-requests`
- CDN (browser): https://unpkg.com/palatine-speech-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/palatine-speech-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PalatineSpeechPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Palatine API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `transcribe` (default) | Transcribe file | `POST /api/v1/transcribe/do_transcribe` |
| `transcribeUrl` | Transcribe from URL | `POST /api/v1/transcribe/do_transcribe_by_url` |
| `getTranscription` | Get transcription | `GET /api/v1/transcribe/task_status/{taskId}` |
| `diarize` | Separate speakers | `POST /api/v1/diarization/do_diarize` |
| `getDiarization` | Get speaker separation | `GET /api/v1/diarization/task_status/{taskId}` |
| `analyzeSentiment` | Analyze sentiment | `POST /api/v1/sentiment_analysis/analyze_file` |
| `getSentiment` | Get sentiment result | `GET /api/v1/sentiment_analysis/task_status/{taskId}` |
| `summarizeText` | Summarize text | `POST /api/v1/ai_service/summarize_text` |
| `summarizeFile` | Summarize file | `POST /api/v1/ai_service/summarize_file` |
| `getSummary` | Get summary | `GET /api/v1/ai_service/task_status/{taskId}` |
| `chat` | Send prompt | `POST /api/llm/v1/chat/completions` |
| `chatMessages` | Send conversation | `POST /api/llm/v1/chat/completions` |
| `textToSpeech` | Text to speech | `POST /api/v1/audio/speech` |
| `getBalance` | Get balance | `GET /api/v1/account/balance` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `speechModel` | text | `transcribe`, `transcribeUrl` | Speech model, such as palatine_large_highspeed. |
| `language` | text | `transcribe`, `transcribeUrl` | Language code, such as en or pt_BR. |
| `numSpeakers` | text | `transcribe`, `diarize` | Exact number of speakers. |
| `file` | text | `transcribe` (required), `diarize` (required), `analyzeSentiment` (required), `summarizeFile` (required) | Audio or video file. Base64 data URL or http(s) URL. |
| `sourceUrl` | text | `transcribeUrl` (required) | HTTPS address of the audio or video. |
| `additionalFields` | json-editor | `transcribeUrl`, `chat`, `chatMessages`, `textToSpeech` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `taskId` | text | `getTranscription` (required), `getDiarization` (required), `getSentiment` (required), `getSummary` (required) | Task ID returned when the job starts. |
| `summaryTask` | text | `summarizeText`, `summarizeFile` | Kind of summary, such as user_prompt or meeting_summary. |
| `prompt` | textarea | `summarizeText`, `summarizeFile`, `chat` (required) | Instructions for the summary. |
| `text` | textarea | `summarizeText` (required) | Text to process. |
| `model` | text | `chat` (required), `chatMessages` (required), `textToSpeech` (required) | Model identifier. |
| `systemPrompt` | textarea | `chat` | Optional instructions that set the model's behaviour. |
| `temperature` | text | `chat`, `chatMessages` | Sampling temperature. Higher values give more varied output. |
| `maxTokens` | text | `chat`, `chatMessages` | Maximum number of tokens to generate. |
| `messages` | json-editor | `chatMessages` (required) | Conversation, such as [{"role":"user","content":"Hi"}]. JSON. |
| `speechText` | textarea | `textToSpeech` (required) | Text to speak. |
| `voice` | text | `textToSpeech` | Name of the voice. |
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
  "type": "PalatineSpeechPlugin",
  "name": "palatineSpeechStep",
  "setting": {
    "action": "transcribe",
    "apiKey": "{{this.state.envData.PALATINE_SPEECH_API_KEY}}",
    "file": "{{this.state.steps.previous.output.data.file}}"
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
- File jobs run in the background. Read the result with the matching get action and the returned task ID.

See `skill.md` for the machine-readable description used by AI agents.
