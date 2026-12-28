# Kommo CRM Plugin

Manage leads, contacts, companies, tasks and notes in Kommo (formerly amoCRM). One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-kommo](https://www.npmjs.com/package/n8n-nodes-kommo) (#6). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
KommoPlugin
```

- npm package: `kommo-plugin-flow-requests`
- CDN (browser): https://unpkg.com/kommo-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/kommo-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `KommoPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `subdomain` | text | yes | Account name in https://NAME.kommo.com. |
| `accessToken` | text | yes | Long-lived token from your Kommo private integration. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `createLead` (default) | Create lead | `POST /leads` |
| `createLeadWithContact` | Create leads with contacts | `POST /leads/complex` |
| `updateLead` | Update lead | `PATCH /leads/{leadId}` |
| `getLead` | Get lead | `GET /leads/{leadId}` |
| `listLeads` | List leads | `GET /leads` |
| `createContact` | Create contact | `POST /contacts` |
| `updateContact` | Update contact | `PATCH /contacts/{contactId}` |
| `getContact` | Get contact | `GET /contacts/{contactId}` |
| `listContacts` | List contacts | `GET /contacts` |
| `createCompany` | Create company | `POST /companies` |
| `listCompanies` | List companies | `GET /companies` |
| `createTask` | Create task | `POST /tasks` |
| `listTasks` | List tasks | `GET /tasks` |
| `addNote` | Add note | `POST /{entityType}/{entityId}/notes` |
| `listPipelines` | List pipelines | `GET /leads/pipelines` |
| `listUsers` | List users | `GET /users` |
| `getAccount` | Get account | `GET /account` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `leadName` | text | `createLead` (required), `updateLead` | Name of the lead. |
| `price` | text | `createLead`, `updateLead` | Value of the lead. |
| `pipelineId` | text | `createLead`, `updateLead` | ID of the pipeline. |
| `statusId` | text | `createLead`, `updateLead` | ID of the pipeline stage. |
| `responsibleUserId` | text | `createLead`, `updateLead`, `createContact`, `createTask` | ID of the user responsible. |
| `customFields` | json-editor | `createLead`, `updateLead`, `createContact`, `updateContact`, `createCompany` | JSON array in Kommo's custom_fields_values format, for example for phone and email. JSON. |
| `additionalFields` | json-editor | `createLead`, `updateLead`, `getLead`, `listLeads`, `createContact`, `updateContact`, `getContact`, `listContacts`, `createCompany`, `listCompanies`, `createTask`, `listTasks`, `addNote`, `getAccount` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `leadData` | json-editor | `createLeadWithContact` (required) | JSON array of leads with embedded contacts and companies, in Kommo's complex format. JSON. |
| `leadId` | text | `updateLead` (required), `getLead` (required) | ID of the lead. |
| `include` | text | `getLead`, `listLeads`, `getContact`, `listContacts`, `getAccount` | Related data to return, such as contacts. |
| `query` | text | `listLeads`, `listContacts`, `listCompanies` | Search text. |
| `page` | text | `listLeads`, `listContacts`, `listCompanies`, `listTasks` | Page number to return. |
| `limit` | text | `listLeads`, `listContacts`, `listCompanies`, `listTasks` | Maximum number of results to return. |
| `contactName` | text | `createContact` (required), `updateContact` | Full name of the contact. |
| `contactId` | text | `updateContact` (required), `getContact` (required) | ID of the contact. |
| `companyName` | text | `createCompany` (required) | Name of the company. |
| `taskText` | textarea | `createTask` (required) | What needs to be done. |
| `dueTimestamp` | text | `createTask` (required) | Due time in seconds since 1970. |
| `entityNumber` | text | `createTask` | ID of the linked record. |
| `entityType` | select | `createTask`, `addNote` (required) | Kind of record. One of `leads`, `contacts`, `companies`. |
| `entityId` | text | `addNote` (required) | ID of the record. |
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
  "type": "KommoPlugin",
  "name": "kommoStep",
  "setting": {
    "action": "createLead",
    "subdomain": "your-subdomain",
    "accessToken": "{{this.state.envData.KOMMO_ACCESS_TOKEN}}",
    "leadName": "{{this.state.steps.previous.output.data.leadName}}"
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
