# Skill: WorkBuddy Plugin

**Name:** WorkBuddyPlugin  
**Version:** 1.0.0  
**npm package:** workbuddy-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/workbuddy-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/workbuddy-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** WorkBuddyPlugin

---

## Description

Manage jobs, customers, quotes and invoices in WorkBuddy field service software. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a job from a request.
- Find jobs or update their status.
- Read customers, quotes or invoices.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | WorkBuddy address, such as https://yourcompany.workbuddy.com. |
| `clientId` | text | yes | OAuth client ID. |
| `clientSecret` | text | yes | OAuth client secret. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `searchJobs` (default) | Search jobs | `POST /jobs/search` |
| `getJob` | Get job | `GET /jobs/{jobIdentifier}` |
| `createJob` | Create job | `POST /jobs` |
| `updateJob` | Update job | `PATCH /jobs/{jobId}` |
| `updateJobStatus` | Update job status | `PATCH /jobs/{jobId}/status` |
| `getJobStages` | List job stages | `GET /jobs/{jobId}/stages` |
| `deleteJob` | Delete job | `DELETE /jobs/{jobId}` |
| `getCustomer` | Get customer | `GET /customers/{customerId}` |
| `createCustomer` | Create customer | `POST /customers` |
| `getQuote` | Get quote | `GET /quotes/{quoteId}` |
| `getInvoice` | Get invoice | `GET /invoices/{invoiceId}` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `searchText` | text | `searchJobs` | Text to search for. |
| `additionalFields` | json-editor | `searchJobs`, `updateJobStatus` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `jobIdentifier` | text | `getJob` (required) | Job ID, job number or external ID. |
| `job` | json-editor | `createJob` (required), `updateJob` (required) | Job fields, as defined by WorkBuddy. JSON. |
| `jobId` | text | `updateJob` (required), `updateJobStatus` (required), `getJobStages` (required), `deleteJob` (required) | ID of the job. |
| `statusId` | text | `updateJobStatus` (required) | ID of the new status. |
| `customerId` | text | `getCustomer` (required) | ID of the customer. |
| `customer` | json-editor | `createCustomer` (required) | Customer fields, as defined by WorkBuddy. JSON. |
| `quoteId` | text | `getQuote` (required) | ID of the quote. |
| `invoiceId` | text | `getInvoice` (required) | ID of the invoice. |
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

- `{{this.state.steps.workbuddyStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.workbuddyStep.output.data}}` — the full result
- `{{this.state.steps.workbuddyStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "WorkBuddyPlugin",
  "name": "workbuddyStep",
  "setting": {
    "action": "searchJobs",
    "baseUrl": "{{this.state.envData.WORKBUDDY_BASE_URL}}",
    "clientId": "your-clientId",
    "clientSecret": "{{this.state.envData.WORKBUDDY_CLIENT_SECRET}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- WorkBuddy has many more resources. Use `customRequest` with a path such as `/webhooks`.
