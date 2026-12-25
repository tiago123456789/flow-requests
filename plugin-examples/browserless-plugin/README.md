# Browserless Plugin

Take screenshots, create PDFs and scrape pages with Browserless. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-browserless-api](https://www.npmjs.com/package/n8n-nodes-browserless-api) (#75). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
BrowserlessPlugin
```

- npm package: `browserless-plugin-flow-requests`
- CDN (browser): https://unpkg.com/browserless-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/browserless-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `BrowserlessPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Browserless region or self-hosted URL. Default: `https://production-sfo.browserless.io`. |
| `apiToken` | text | yes | Browserless token. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `screenshot` (default) | Take screenshot | `POST /chromium/screenshot` |
| `pdf` | Create PDF | `POST /chromium/pdf` |
| `content` | Get rendered HTML | `POST /chromium/content` |
| `scrape` | Scrape elements | `POST /chromium/scrape` |
| `smartScrape` | Smart scrape | `POST /smart-scrape` |
| `unblock` | Get blocked page | `POST /chromium/unblock` |
| `search` | Search the web | `POST /search` |
| `map` | Map website | `POST /map` |
| `startCrawl` | Start crawl | `POST /crawl` |
| `getCrawl` | Get crawl | `GET /crawl/{crawlId}` |
| `runAgent` | Start AI agent task | `POST /agent/run` |
| `getAgentRun` | Get AI agent result | `GET /agent/run/{agentRunId}` |
| `runFunction` | Run browser function | `POST /function` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `url` | text | `screenshot` (required), `pdf` (required), `content` (required), `scrape` (required), `smartScrape` (required), `unblock` (required), `map` (required), `startCrawl` (required) | Page address, starting with https://. |
| `fullPage` | select | `screenshot` | Whether to capture the whole page. `true` or `false`. |
| `imageType` | select | `screenshot` | Image format. One of `png`, `jpeg`, `webp`. |
| `additionalFields` | json-editor | `screenshot`, `pdf`, `content`, `scrape`, `smartScrape`, `unblock`, `search`, `map`, `startCrawl`, `runAgent`, `runFunction` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `paperFormat` | select | `pdf` | Paper size. One of `A4`, `Letter`, `Legal`, `A3`. |
| `landscape` | select | `pdf` | Whether to use landscape orientation. `true` or `false`. |
| `printBackground` | select | `pdf` | Whether to print backgrounds. `true` or `false`. |
| `elements` | json-editor | `scrape` (required) | JSON array of selectors, such as [{"selector":"h1"}]. JSON. |
| `formats` | text | `smartScrape` | Formats to return, such as markdown or html. Comma-separated or a JSON array. |
| `query` | text | `search` (required) | Search text. |
| `limit` | text | `search`, `map`, `startCrawl` | Maximum number of results to return. |
| `crawlId` | text | `getCrawl` (required) | ID of the crawl. |
| `task` | textarea | `runAgent` (required) | What the agent should do. |
| `agentRunId` | text | `getAgentRun` (required) | ID of the agent run. |
| `code` | code-editor | `runFunction` (required) | Puppeteer function that is the default export. |
| `context` | json-editor | `runFunction` | Values passed to the function. JSON. |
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
  "type": "BrowserlessPlugin",
  "name": "browserlessStep",
  "setting": {
    "action": "screenshot",
    "baseUrl": "{{this.state.envData.BROWSERLESS_BASE_URL}}",
    "apiToken": "{{this.state.envData.BROWSERLESS_API_TOKEN}}",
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
