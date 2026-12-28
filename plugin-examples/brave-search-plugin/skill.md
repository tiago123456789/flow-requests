# Skill: Brave Search Plugin

**Name:** BraveSearchPlugin  
**Version:** 1.0.0  
**npm package:** brave-search-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/brave-search-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/brave-search-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** BraveSearchPlugin

---

## Description

Search the web, news, images, videos and places with the Brave Search API. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Get independent web search results.
- Find recent news.
- Collect web context for an AI step.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Brave Search subscription token. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `webSearch` (default) | Web search | `GET /web/search` |
| `newsSearch` | News search | `GET /news/search` |
| `imageSearch` | Image search | `GET /images/search` |
| `videoSearch` | Video search | `GET /videos/search` |
| `llmContext` | Web context for AI | `GET /llm/context` |
| `placeSearch` | Place search | `GET /local/place_search` |
| `suggest` | Search suggestions | `GET /suggest/search` |
| `spellcheck` | Spell check | `GET /spellcheck/search` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `query` | text | `webSearch` (required), `newsSearch` (required), `imageSearch` (required), `videoSearch` (required), `llmContext` (required), `placeSearch` (required), `suggest` (required), `spellcheck` (required) | Search text. |
| `count` | text | `webSearch`, `newsSearch`, `imageSearch`, `videoSearch`, `llmContext`, `placeSearch`, `suggest` | Number of results. |
| `offset` | text | `webSearch`, `newsSearch`, `videoSearch` | Pages of results to skip, up to 9. |
| `freshness` | text | `webSearch`, `newsSearch`, `videoSearch` | Age of the results: pd, pw, pm, py, or a range such as 2026-01-01to2026-01-31. |
| `searchCountry` | text | `webSearch`, `newsSearch`, `imageSearch`, `videoSearch`, `llmContext`, `suggest`, `spellcheck` | Two-letter country code, such as BR. |
| `searchLang` | text | `webSearch`, `newsSearch`, `imageSearch`, `videoSearch`, `llmContext` | Language of the results, such as pt-br. |
| `safesearch` | select | `webSearch` | Adult content filter. One of `off`, `moderate`, `strict`. |
| `additionalFields` | json-editor | `webSearch`, `newsSearch`, `imageSearch`, `videoSearch`, `llmContext`, `placeSearch`, `suggest`, `spellcheck` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `place` | text | `placeSearch` | Area to search in, such as san francisco ca united states. |
| `latitude` | text | `placeSearch` | Latitude in decimal degrees. |
| `longitude` | text | `placeSearch` | Longitude in decimal degrees. |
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

- `{{this.state.steps.braveSearchStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.braveSearchStep.output.data}}` — the full result
- `{{this.state.steps.braveSearchStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "BraveSearchPlugin",
  "name": "braveSearchStep",
  "setting": {
    "action": "webSearch",
    "apiKey": "{{this.state.envData.BRAVE_SEARCH_API_KEY}}",
    "query": "{{this.state.steps.previous.output.data.query}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
