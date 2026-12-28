# Skill: Parsera Plugin

**Name:** ParseraPlugin  
**Version:** 1.0.0  
**npm package:** parsera-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/parsera-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/parsera-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ParseraPlugin

---

## Description

Extract structured data from web pages, HTML or text with Parsera. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Turn a web page into structured fields.
- Extract data from HTML you already have.
- Convert a page to Markdown.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Parsera API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `extract` (default) | Extract data from URL | `POST /extract` |
| `parse` | Extract data from HTML or text | `POST /parse` |
| `extractMarkdown` | Get page as Markdown | `POST /extract_markdown` |
| `startAgentExtract` | Start agent extraction | `POST /agent/extract` |
| `getAgentExtract` | Get agent extraction result | `GET /agent/extract/{agentTaskId}` |
| `listScrapers` | List saved scrapers | `GET /scrapers` |
| `runScraper` | Run saved scraper | `POST /scrapers/run_async` |
| `getScraperRun` | Get saved scraper result | `GET /scrapers/run_async/{runId}` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `extract` (required), `extractMarkdown` (required), `startAgentExtract` (required), `runScraper` | Page address, starting with https://. |
| `attributes` | json-editor | `extract`, `parse`, `startAgentExtract` | Fields to extract, such as {"title":"Article title"}. JSON. |
| `prompt` | textarea | `extract`, `parse`, `startAgentExtract` | Prompt or instruction. |
| `proxyCountry` | text | `extract`, `extractMarkdown` | Proxy country name, such as UnitedStates. |
| `cookies` | json-editor | `extract` | JSON array of cookies to use. JSON. |
| `additionalFields` | json-editor | `extract`, `parse`, `extractMarkdown`, `startAgentExtract`, `runScraper` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `content` | textarea | `parse` (required) | HTML or text to parse. |
| `agentTaskId` | text | `getAgentExtract` (required) | ID of the extraction task. |
| `scraperId` | text | `runScraper` (required) | ID of the saved scraper. |
| `runId` | text | `getScraperRun` (required) | ID of the scraper run. |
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

- `{{this.state.steps.parseraStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.parseraStep.output.data}}` — the full result
- `{{this.state.steps.parseraStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "ParseraPlugin",
  "name": "parseraStep",
  "setting": {
    "action": "extract",
    "apiKey": "{{this.state.envData.PARSERA_API_KEY}}",
    "url": "{{this.state.steps.previous.output.data.url}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
