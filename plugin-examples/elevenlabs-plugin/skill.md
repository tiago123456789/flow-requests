# Skill: ElevenLabs Plugin

**Name:** ElevenLabsPlugin  
**Version:** 1.0.0  
**npm package:** elevenlabs-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/elevenlabs-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/elevenlabs-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ElevenLabsPlugin

---

## Description

Generate speech, transcribe audio and manage voices with ElevenLabs. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Turn text from an earlier step into an audio file.
- Transcribe a recording.
- Convert a recording to another voice, or generate a sound effect.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | ElevenLabs API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `textToSpeech` (default) | Text to speech | `POST /v1/text-to-speech/{voiceId}` |
| `speechToText` | Speech to text | `POST /v1/speech-to-text` |
| `speechToSpeech` | Speech to speech | `POST /v1/speech-to-speech/{voiceId}` |
| `soundEffect` | Generate sound effect | `POST /v1/sound-generation` |
| `listVoices` | List voices | `GET /v2/voices` |
| `getVoice` | Get voice | `GET /v1/voices/{voiceId}` |
| `cloneVoice` | Clone voice from audio | `POST /v1/voices/add` |
| `deleteVoice` | Delete voice | `DELETE /v1/voices/{voiceId}` |
| `listModels` | List models | `GET /v1/models` |
| `getUser` | Get account and quota | `GET /v1/user` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `voiceId` | text | `textToSpeech` (required), `speechToSpeech` (required), `getVoice` (required), `deleteVoice` (required) | ID of the voice. Use the List voices action to find it. |
| `outputFormat` | text | `textToSpeech`, `speechToSpeech` | Audio format, such as mp3_44100_128. |
| `text` | textarea | `textToSpeech` (required), `soundEffect` (required) | Text content. |
| `modelId` | text | `textToSpeech` | Text-to-speech model, such as eleven_multilingual_v2. |
| `voiceSettings` | json-editor | `textToSpeech` | Optional object with stability, similarity_boost, style and speed. JSON. |
| `additionalFields` | json-editor | `textToSpeech`, `speechToText`, `speechToSpeech`, `soundEffect`, `listVoices`, `getVoice`, `cloneVoice` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `audio` | text | `speechToText` (required), `speechToSpeech` (required), `cloneVoice` (required) | Audio to process. Base64 data URL or http(s) URL. |
| `sttModelId` | text | `speechToText` (required) | Transcription model. Default: `scribe_v1`. |
| `languageCode` | text | `speechToText` | Language of the audio. Detected automatically when empty. |
| `diarize` | select | `speechToText` | Whether to label who is speaking. `true` or `false`. |
| `stsModelId` | text | `speechToSpeech` | Speech-to-speech model, such as eleven_multilingual_sts_v2. |
| `durationSeconds` | text | `soundEffect` | Length of the sound effect in seconds. |
| `search` | text | `listVoices` | Text to search for in voice names. |
| `pageSize` | text | `listVoices` | Number of voices to return. |
| `voiceName` | text | `cloneVoice` (required) | Name for the cloned voice. |
| `description` | textarea | `cloneVoice` | Description text. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output shape

JSON actions return the service's response. Audio actions return `data.base64`, `data.mimeType` and `data.fileName`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.elevenlabsStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.elevenlabsStep.output.data}}` — the full result
- `{{this.state.steps.elevenlabsStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ElevenLabsPlugin",
  "name": "elevenlabsStep",
  "setting": {
    "action": "textToSpeech",
    "apiKey": "{{this.state.envData.ELEVENLABS_API_KEY}}",
    "voiceId": "your-voice-id",
    "text": "Hello from Flow Requests."
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
