# Parsera Plugin

Extract structured data from web pages, HTML or text with Parsera. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-aiscraper](https://www.npmjs.com/package/n8n-nodes-aiscraper) (#23). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ParseraPlugin
```

- npm package: `parsera-plugin-flow-requests`
- CDN (browser): https://unpkg.com/parsera-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/parsera-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ParseraPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Parsera API key. |

## Actions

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

## Action settings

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
  "type": "ParseraPlugin",
  "name": "parseraStep",
  "setting": {
    "action": "extract",
    "apiKey": "{{this.state.envData.PARSERA_API_KEY}}",
    "url": "{{this.state.steps.previous.output.data.url}}"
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
