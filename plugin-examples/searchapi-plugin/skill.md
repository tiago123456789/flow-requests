# Skill: SearchApi Plugin

**Name:** SearchApiPlugin  
**Version:** 1.0.0  
**npm package:** searchapi-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/searchapi-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/searchapi-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** SearchApiPlugin

---

## Description

Get structured results from Google, Bing, YouTube, Amazon and other engines with SearchApi.io. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Get search engine results as JSON.
- Read a YouTube transcript.
- Track prices, flights, jobs or trends.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | SearchApi key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `search` (default) | Search | `GET /search` |
| `searchAnyEngine` | Search with another engine | `GET /search` |
| `youtubeTranscript` | Get YouTube transcript | `GET /search?engine=youtube_transcripts` |
| `getAccount` | Get account usage | `GET /me` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `engine` | select | `search` (required) | Search engine to use. One of `google`, `google_news`, `google_maps`, `google_shopping`, `google_images`, `google_videos`, `google_scholar`, `google_jobs`, `google_flights`, `google_hotels`, `google_trends`, `google_ai_mode`, `bing`, `bing_news`, `duckduckgo`, `baidu`, `youtube`, `youtube_video`, `youtube_transcripts`, `amazon_search`, `amazon_product`, `walmart_search`, `tiktok_profile`, `instagram_profile`. Default: `google`. |
| `q` | text | `search`, `searchAnyEngine` | What to search for. Some engines, such as google_flights, use additional fields instead. |
| `location` | text | `search` | Place the search comes from, such as New York. |
| `gl` | text | `search` | Two-letter country code, such as br. |
| `hl` | text | `search` | Language code, such as pt. |
| `page` | text | `search` | Page number to return. |
| `additionalFields` | json-editor | `search`, `searchAnyEngine`, `youtubeTranscript` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `engineName` | text | `searchAnyEngine` (required) | Any engine name from the SearchApi documentation. |
| `videoId` | text | `youtubeTranscript` (required) | YouTube video ID. |
| `lang` | text | `youtubeTranscript` | Transcript language, such as en. |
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

- `{{this.state.steps.searchapiStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.searchapiStep.output.data}}` — the full result
- `{{this.state.steps.searchapiStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "SearchApiPlugin",
  "name": "searchapiStep",
  "setting": {
    "action": "search",
    "apiKey": "{{this.state.envData.SEARCHAPI_API_KEY}}",
    "engine": "google"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Put engine-specific parameters in `additionalFields`, for example `{"departure_id":"JFK","arrival_id":"GRU","outbound_date":"2027-03-01"}` for `google_flights`.
