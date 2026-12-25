# Skill: Power BI Plugin

**Name:** PowerBiPlugin  
**Version:** 1.0.0  
**npm package:** power-bi-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/power-bi-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/power-bi-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** PowerBiPlugin

---

## Description

Refresh datasets, run DAX queries, push rows and export reports in Power BI. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Refresh a dataset after data changes.
- Run a DAX query.
- Export a report to PDF or PowerPoint.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `tenantId` | text | yes | Microsoft Entra tenant ID. |
| `clientId` | text | yes | Application (client) ID. |
| `clientSecret` | text | yes | Client secret of the application. |

## Actions (`action`)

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

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.powerBiStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.powerBiStep.output.data}}` — the full result
- `{{this.state.steps.powerBiStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Signs in with a service principal. Allow service principals in the Power BI admin settings and add it to the workspace.
