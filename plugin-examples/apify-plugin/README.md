# Apify Plugin

Run Apify Actors and tasks and read their datasets and key-value stores. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@apify/n8n-nodes-apify](https://www.npmjs.com/package/@apify/n8n-nodes-apify) (#9). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ApifyPlugin
```

- npm package: `apify-plugin-flow-requests`
- CDN (browser): https://unpkg.com/apify-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/apify-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ApifyPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiToken` | text | yes | Apify API token. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `runActorAndGetItems` (default) | Run Actor and get results | `POST /acts/{actorId}/run-sync-get-dataset-items` |
| `runActor` | Start Actor | `POST /acts/{actorId}/runs` |
| `runTask` | Start Actor task | `POST /actor-tasks/{taskId}/runs` |
| `scrapeWebsite` | Scrape website content | `POST /acts/apify~website-content-crawler/run-sync-get-dataset-items` |
| `getRun` | Get run | `GET /actor-runs/{runId}` |
| `getLastRun` | Get last run of an Actor | `GET /acts/{actorId}/runs/last` |
| `abortRun` | Abort run | `POST /actor-runs/{runId}/abort` |
| `listRuns` | List runs | `GET /actor-runs` |
| `getItems` | Get dataset items | `GET /datasets/{datasetId}/items` |
| `getRecord` | Get key-value store record | `GET /key-value-stores/{storeId}/records/{recordKey}` |
| `setRecord` | Save key-value store record | `PUT /key-value-stores/{storeId}/records/{recordKey}` |
| `listActors` | List my Actors | `GET /acts` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `actorId` | text | `runActorAndGetItems` (required), `runActor` (required), `getLastRun` (required) | Actor ID or username~actor-name, such as apify~web-scraper. |
| `timeout` | text | `runActorAndGetItems`, `runActor`, `runTask` | Maximum run time in seconds. |
| `memory` | text | `runActorAndGetItems`, `runActor`, `runTask` | Memory in megabytes, a power of 2 such as 1024. |
| `limit` | text | `runActorAndGetItems`, `listRuns`, `getItems`, `listActors` | Maximum number of results to return. |
| `actorInput` | json-editor | `runActorAndGetItems`, `runActor`, `runTask` | Input of the Actor. JSON. |
| `waitForFinish` | text | `runActor`, `runTask`, `getRun` | Seconds to wait for the run to finish, up to 60. |
| `taskId` | text | `runTask` (required) | Actor task ID or username~task-name. |
| `startUrls` | json-editor | `scrapeWebsite` (required) | JSON array such as [{"url":"https://example.com"}]. JSON. |
| `maxPages` | text | `scrapeWebsite` | Maximum number of pages to crawl. Default: `1`. |
| `additionalFields` | json-editor | `scrapeWebsite`, `getLastRun`, `listRuns`, `getItems`, `listActors` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `runId` | text | `getRun` (required), `abortRun` (required) | ID of the run. |
| `offset` | text | `listRuns`, `getItems`, `listActors` | Number of results to skip. |
| `datasetId` | text | `getItems` (required) | ID of the dataset. |
| `storeId` | text | `getRecord` (required), `setRecord` (required) | ID of the key-value store. |
| `recordKey` | text | `getRecord` (required), `setRecord` (required) | Key of the record. |
| `recordValue` | json-editor | `setRecord` (required) | JSON value to store. JSON. |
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
  "type": "ApifyPlugin",
  "name": "apifyStep",
  "setting": {
    "action": "runActorAndGetItems",
    "apiToken": "{{this.state.envData.APIFY_API_TOKEN}}",
    "actorId": "{{this.state.steps.previous.output.data.actorId}}"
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
- `runActorAndGetItems` waits up to 5 minutes, which is Apify's limit. For longer runs use `runActor`, then `getRun` and `getItems`.

See `skill.md` for the machine-readable description used by AI agents.
