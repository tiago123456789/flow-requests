# Power BI Plugin

Refresh datasets, run DAX queries, push rows and export reports in Power BI. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-powerbi](https://www.npmjs.com/package/n8n-nodes-powerbi) (#62). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
PowerBiPlugin
```

- npm package: `power-bi-plugin-flow-requests`
- CDN (browser): https://unpkg.com/power-bi-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/power-bi-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `PowerBiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `tenantId` | text | yes | Microsoft Entra tenant ID. |
| `clientId` | text | yes | Application (client) ID. |
| `clientSecret` | text | yes | Client secret of the application. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `listWorkspaces` | List workspaces | `GET /groups` |
| `listDatasets` | List datasets | `GET /groups/{groupId}/datasets` |
| `refreshDataset` (default) | Refresh dataset | `POST /groups/{groupId}/datasets/{datasetId}/refreshes` |
| `getRefreshes` | Get refresh history | `GET /groups/{groupId}/datasets/{datasetId}/refreshes` |
| `executeQuery` | Run DAX query | `POST /groups/{groupId}/datasets/{datasetId}/executeQueries` |
| `addRows` | Add rows to push table | `POST /groups/{groupId}/datasets/{datasetId}/tables/{tableName}/rows` |
| `listReports` | List reports | `GET /groups/{groupId}/reports` |
| `exportReport` | Start report export | `POST /groups/{groupId}/reports/{reportId}/ExportTo` |
| `getExport` | Get export status | `GET /groups/{groupId}/reports/{reportId}/exports/{exportId}` |
| `downloadExport` | Download export | `GET /groups/{groupId}/reports/{reportId}/exports/{exportId}/file` |
| `listDashboards` | List dashboards | `GET /groups/{groupId}/dashboards` |
| `refreshDataflow` | Refresh dataflow | `POST /groups/{groupId}/dataflows/{dataflowId}/refreshes` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `groupId` | text | most actions | ID of the workspace. |
| `datasetId` | text | `refreshDataset` (required), `getRefreshes` (required), `executeQuery` (required), `addRows` (required) | ID of the dataset. |
| `additionalFields` | json-editor | `refreshDataset`, `getRefreshes`, `executeQuery`, `exportReport` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `daxQuery` | code-editor | `executeQuery` (required) | DAX query, such as EVALUATE VALUES(Sales[Region]). |
| `tableName` | text | `addRows` (required) | Name of the table. |
| `rows` | json-editor | `addRows` (required) | JSON array of rows. JSON. |
| `reportId` | text | `exportReport` (required), `getExport` (required), `downloadExport` (required) | ID of the report. |
| `exportFormat` | select | `exportReport` (required) | File format. One of `PDF`, `PPTX`, `PNG`. Default: `PDF`. |
| `exportId` | text | `getExport` (required), `downloadExport` (required) | Export ID returned by Start report export. |
| `dataflowId` | text | `refreshDataflow` (required) | ID of the dataflow. |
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
  "type": "PowerBiPlugin",
  "name": "powerBiStep",
  "setting": {
    "action": "refreshDataset",
    "tenantId": "your-tenantId",
    "clientId": "your-clientId",
    "clientSecret": "{{this.state.envData.POWER_BI_CLIENT_SECRET}}",
    "groupId": "{{this.state.steps.previous.output.data.groupId}}",
    "datasetId": "{{this.state.steps.previous.output.data.datasetId}}"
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
- Signs in with a service principal. Allow service principals in the Power BI admin settings and add it to the workspace.

See `skill.md` for the machine-readable description used by AI agents.
