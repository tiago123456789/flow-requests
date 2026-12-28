# Skill: Tavily Plugin

**Name:** TavilyPlugin  
**Version:** 1.0.0  
**npm package:** tavily-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/tavily-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/tavily-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** TavilyPlugin

---

## Description

Search the web and extract, crawl or map pages with Tavily. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Give an AI step fresh search results.
- Extract clean text from URLs.
- Crawl or map a website, or run a research task.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Tavily API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `search` (default) | Search the web | `POST /search` |
| `extract` | Extract content from URLs | `POST /extract` |
| `crawl` | Crawl website | `POST /crawl` |
| `map` | Map website | `POST /map` |
| `startResearch` | Start research | `POST /research` |
| `getResearch` | Get research result | `GET /research/{requestId}` |
| `getUsage` | Get usage | `GET /usage` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `query` | text | `search` (required) | Search text. |
| `searchDepth` | select | `search` | How thorough the search is. One of `basic`, `advanced`. Default: `basic`. |
| `topic` | select | `search` | Kind of results. One of `general`, `news`, `finance`. Default: `general`. |
| `maxResults` | text | `search` | Maximum number of results, up to 20. Default: `5`. |
| `includeAnswer` | select | `search` | Whether to include a generated answer. `true` or `false`. |
| `includeRawContent` | select | `search` | Whether to include the full page content. `true` or `false`. |
| `timeRange` | select | `search` | Only results from this period. One of `day`, `week`, `month`, `year`. |
| `includeDomains` | text | `search` | Only these domains. Comma-separated or a JSON array. |
| `excludeDomains` | text | `search` | Domains to leave out. Comma-separated or a JSON array. |
| `additionalFields` | json-editor | `search`, `extract`, `crawl`, `map`, `startResearch` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `urls` | text | `extract` (required) | Pages to read. Comma-separated or a JSON array. |
| `contentFormat` | select | `extract`, `crawl` | Format of the content. One of `markdown`, `text`. Default: `markdown`. |
| `url` | text | `crawl` (required), `map` (required) | Website address to start from. |
| `instructions` | textarea | `crawl`, `map` | What to look for, in plain language. |
| `maxDepth` | text | `crawl`, `map` | How many links deep to go. Default: `1`. |
| `limit` | text | `crawl`, `map` | Maximum number of results to return. |
| `researchInput` | textarea | `startResearch` (required) | Research question or task. |
| `requestId` | text | `getResearch` (required) | ID of the research task. |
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

- `{{this.state.steps.tavilyStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.tavilyStep.output.data}}` — the full result
- `{{this.state.steps.tavilyStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "TavilyPlugin",
  "name": "tavilyStep",
  "setting": {
    "action": "search",
    "apiKey": "{{this.state.envData.TAVILY_API_KEY}}",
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
