# Skill: Apify Plugin

**Name:** ApifyPlugin  
**Version:** 1.0.0  
**npm package:** apify-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/apify-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/apify-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ApifyPlugin

---

## Description

Run Apify Actors and tasks and read their datasets and key-value stores. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Run a ready-made scraper from the Apify Store.
- Read the results of a finished run.
- Scrape one page as Markdown.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiToken` | text | yes | Apify API token. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.apifyStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.apifyStep.output.data}}` — the full result
- `{{this.state.steps.apifyStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- `runActorAndGetItems` waits up to 5 minutes, which is Apify's limit. For longer runs use `runActor`, then `getRun` and `getItems`.
