# Reportei Plugin

Create marketing reports and dashboards and add timeline milestones in Reportei. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@reportei/n8n-nodes-reportei](https://www.npmjs.com/package/@reportei/n8n-nodes-reportei) (#95). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ReporteiPlugin
```

- npm package: `reportei-plugin-flow-requests`
- CDN (browser): https://unpkg.com/reportei-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/reportei-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ReporteiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiToken` | text | yes | Reportei API token. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `createReport` (default) | Create report | `POST /create_report` |
| `createDashboard` | Create dashboard | `POST /create_dashboard` |
| `addMilestone` | Add timeline milestone | `POST /add_to_timeline` |
| `listClients` | List clients | `GET /clients` |
| `listIntegrations` | List integrations of a client | `GET /clients/{clientId}/integrations` |
| `listReports` | List reports of a client | `GET /clients/{clientId}/reports` |
| `listTemplates` | List templates | `GET /templates` |
| `getMe` | Get my company | `GET /me` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `clientId` | text | `createReport` (required), `createDashboard` (required), `addMilestone` (required), `listIntegrations` (required), `listReports` (required) | ID of the client project. |
| `integrationIds` | json-editor | `createReport` (required), `createDashboard` (required) | JSON array of integration IDs. List integrations returns them. JSON. |
| `analysisStart` | text | `createReport` (required), `createDashboard` (required) | First day, as YYYY-MM-DD. |
| `analysisEnd` | text | `createReport` (required), `createDashboard` (required) | Last day, as YYYY-MM-DD. |
| `comparisonStart` | text | `createReport`, `createDashboard` | First day to compare with, as YYYY-MM-DD. |
| `comparisonEnd` | text | `createReport`, `createDashboard` | Last day to compare with, as YYYY-MM-DD. |
| `reportTitle` | text | `createReport` (required), `createDashboard` (required) | Title of the report. |
| `subtitle` | text | `createReport`, `createDashboard` | Subtitle of the report. |
| `reportTemplateId` | text | `createReport`, `createDashboard` | ID of the template. |
| `additionalFields` | json-editor | `createReport`, `createDashboard`, `addMilestone`, `listClients`, `listIntegrations`, `listReports`, `listTemplates` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `milestoneTitle` | text | `addMilestone` (required) | Title of the milestone. |
| `content` | textarea | `addMilestone` (required) | Details of the milestone. |
| `reportId` | text | `addMilestone` | ID of a report to link. |
| `limit` | text | `listClients`, `listIntegrations`, `listReports` | Maximum number of results to return. |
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
  "type": "ReporteiPlugin",
  "name": "reporteiStep",
  "setting": {
    "action": "createReport",
    "apiToken": "{{this.state.envData.REPORTEI_API_TOKEN}}",
    "clientId": "{{this.state.steps.previous.output.data.clientId}}",
    "integrationIds": "{{this.state.steps.previous.output.data.integrationIds}}",
    "analysisStart": "{{this.state.steps.previous.output.data.analysisStart}}",
    "analysisEnd": "{{this.state.steps.previous.output.data.analysisEnd}}",
    "reportTitle": "{{this.state.steps.previous.output.data.reportTitle}}"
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
