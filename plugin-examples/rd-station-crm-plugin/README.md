# RD Station CRM Plugin

Manage deals, contacts, organizations, tasks and activities in RD Station CRM. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-rd-station-crm](https://www.npmjs.com/package/n8n-nodes-rd-station-crm) (#18). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
RdStationCrmPlugin
```

- npm package: `rd-station-crm-plugin-flow-requests`
- CDN (browser): https://unpkg.com/rd-station-crm-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/rd-station-crm-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `RdStationCrmPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `token` | text | yes | Instance token from your RD Station CRM profile. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `createDeal` (default) | Create deal | `POST /deals` |
| `updateDeal` | Update deal | `PUT /deals/{dealId}` |
| `moveDeal` | Move deal to stage | `PUT /deals/{dealId}` |
| `getDeal` | Get deal | `GET /deals/{dealId}` |
| `listDeals` | List deals | `GET /deals` |
| `createContact` | Create contact | `POST /contacts` |
| `updateContact` | Update contact | `PUT /contacts/{contactId}` |
| `getContact` | Get contact | `GET /contacts/{contactId}` |
| `listContacts` | List contacts | `GET /contacts` |
| `createOrganization` | Create organization | `POST /organizations` |
| `listOrganizations` | List organizations | `GET /organizations` |
| `createTask` | Create task | `POST /tasks` |
| `listTasks` | List tasks | `GET /tasks` |
| `addNote` | Add note to deal | `POST /activities` |
| `listPipelines` | List pipelines | `GET /deal_pipelines` |
| `listStages` | List stages | `GET /deal_stages` |
| `listUsers` | List users | `GET /users` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `dealName` | text | `createDeal` (required), `updateDeal`, `listDeals` | Name of the deal. |
| `stageId` | text | `createDeal`, `moveDeal` (required), `listDeals` | ID of the pipeline stage. |
| `ownerId` | text | `createDeal`, `updateDeal`, `createOrganization`, `addNote` (required) | ID of the user who owns the record. |
| `rating` | text | `createDeal`, `updateDeal` | Qualification from 1 to 5. |
| `dealContacts` | json-editor | `createDeal` | JSON array of contacts to create with the deal. JSON. |
| `organizationId` | text | `createDeal`, `createContact` | ID of the organization. |
| `additionalFields` | json-editor | `createDeal`, `updateDeal`, `moveDeal`, `listDeals`, `createContact`, `updateContact`, `listContacts`, `createOrganization`, `listOrganizations`, `createTask`, `listTasks`, `addNote`, `listStages` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `dealId` | text | `updateDeal` (required), `moveDeal` (required), `getDeal` (required), `createTask` (required), `listTasks`, `addNote` (required) | ID of the deal. |
| `isWon` | select | `updateDeal` | Whether the deal was won. `true` or `false`. |
| `pipelineId` | text | `listDeals`, `listStages` | ID of the pipeline. |
| `page` | text | `listDeals`, `listContacts`, `listOrganizations`, `listTasks` | Page number to return. |
| `limit` | text | `listDeals`, `listContacts`, `listOrganizations`, `listTasks` | Maximum number of results to return. |
| `contactName` | text | `createContact` (required), `updateContact` | Name of the contact. |
| `jobTitle` | text | `createContact`, `updateContact` | Job title of the contact. |
| `emails` | json-editor | `createContact`, `updateContact` | JSON array such as [{"email":"ana@example.com"}]. JSON. |
| `phones` | json-editor | `createContact`, `updateContact` | JSON array such as [{"phone":"11999999999","type":"cellphone"}]. JSON. |
| `contactId` | text | `updateContact` (required), `getContact` (required) | ID of the contact. |
| `query` | text | `listContacts`, `listOrganizations` | Search text. |
| `email` | text | `listContacts` | Email address. |
| `organizationName` | text | `createOrganization` (required) | Name of the organization. |
| `subject` | text | `createTask` (required) | Subject of the task. |
| `taskType` | select | `createTask` (required) | Type of task. One of `call`, `email`, `meeting`, `task`, `lunch`, `visit`, `whatsapp`. |
| `date` | text | `createTask` (required) | Date, such as 2026-01-31. |
| `hour` | text | `createTask` (required) | Time, such as 14:30. |
| `note` | textarea | `addNote` (required) | Text of the note. |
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
  "type": "RdStationCrmPlugin",
  "name": "rdStationCrmStep",
  "setting": {
    "action": "createDeal",
    "token": "{{this.state.envData.RD_STATION_CRM_TOKEN}}",
    "dealName": "{{this.state.steps.previous.output.data.dealName}}"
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
- Uses the v1 API with an instance token. The OAuth-only v2 API is not covered.

See `skill.md` for the machine-readable description used by AI agents.
