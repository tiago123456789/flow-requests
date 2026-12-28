# Skill: Transcript.lol Plugin

**Name:** TranscriptLolPlugin  
**Version:** 1.0.0  
**npm package:** transcript-lol-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/transcript-lol-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/transcript-lol-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** TranscriptLolPlugin

---

## Description

Create recordings from media URLs and read their transcripts in Transcript.lol. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Transcribe audio or video that is online.
- Get a transcript as text or subtitles.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `accessToken` | text | yes | Transcript.lol access token. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `listWorkspaces` | List workspaces | `GET /spaces` |
| `createRecording` (default) | Create recording from URL | `POST /spaces/{workspaceId}/recordings` |
| `getRecording` | Get recording | `GET /spaces/{workspaceId}/recordings/{recordingId}` |
| `listRecordings` | List recordings | `GET /spaces/{workspaceId}/recordings` |
| `getTranscript` | Get transcript | `GET /spaces/{workspaceId}/recordings/{recordingId}/transcript` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `workspaceId` | text | `createRecording` (required), `getRecording` (required), `listRecordings` (required), `getTranscript` (required) | ID of the workspace. List workspaces returns it. |
| `title` | text | `createRecording` (required) | Title to show or save. |
| `language` | text | `createRecording` (required) | Language of the recording, such as en. |
| `sourceUrl` | text | `createRecording` (required) | Public URL of the audio or video. |
| `externalId` | text | `createRecording` | Your own ID for the recording. |
| `additionalFields` | json-editor | `createRecording`, `listRecordings` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `recordingId` | text | `getRecording` (required), `getTranscript` (required) | ID of the recording. |
| `transcriptFormat` | select | `getTranscript` | Format of the transcript. One of `text`, `json`, `srt`, `vtt`, `csv`. Default: `text`. |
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

- `{{this.state.steps.transcriptLolStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.transcriptLolStep.output.data}}` — the full result
- `{{this.state.steps.transcriptLolStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "TranscriptLolPlugin",
  "name": "transcriptLolStep",
  "setting": {
    "action": "createRecording",
    "accessToken": "{{this.state.envData.TRANSCRIPT_LOL_ACCESS_TOKEN}}",
    "workspaceId": "{{this.state.steps.previous.output.data.workspaceId}}",
    "title": "{{this.state.steps.previous.output.data.title}}",
    "language": "{{this.state.steps.previous.output.data.language}}",
    "sourceUrl": "{{this.state.steps.previous.output.data.sourceUrl}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- The n8n node signs in with OAuth. Flow Requests has no OAuth sign-in, so this plugin needs an access token issued by Transcript.lol.
