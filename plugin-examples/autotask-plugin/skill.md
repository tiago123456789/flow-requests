# Skill: Autotask Plugin

**Name:** AutotaskPlugin  
**Version:** 1.0.0  
**npm package:** autotask-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/autotask-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/autotask-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** AutotaskPlugin

---

## Description

Query, create and update tickets, companies, contacts and any other entity in Autotask PSA. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a ticket in Autotask.
- Find companies, contacts or tickets.
- Add a note to a ticket.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `zoneUrl` | text | yes | Address of your zone, such as https://webservices6.autotask.net/atservicesrest. |
| `username` | text | yes | API user name. |
| `secret` | text | yes | API user secret. |
| `integrationCode` | text | yes | API integration code (tracking identifier). |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `query` (default) | Find records | `POST /{entity}/query` |
| `count` | Count records | `POST /{entity}/query/count` |
| `get` | Get record | `GET /{entity}/{recordId}` |
| `create` | Create record | `POST /{entity}` |
| `update` | Update record | `PATCH /{entity}` |
| `delete` | Delete record | `DELETE /{entity}/{recordId}` |
| `createChild` | Create child record | `POST /{entity}/{parentId}/{childName}` |
| `createTicket` | Create ticket | `POST /Tickets` |
| `getFields` | List entity fields | `GET /{entity}/entityInformation/fields` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `entity` | text | `query` (required), `count` (required), `get` (required), `create` (required), `update` (required), `delete` (required), `createChild` (required), `getFields` (required) | Entity name, such as Tickets, Companies, Contacts or Projects. Default: `Tickets`. |
| `filter` | json-editor | `query` (required), `count` (required) | JSON array such as [{"op":"eq","field":"status","value":1}]. JSON. |
| `maxRecords` | text | `query` | Maximum number of records, up to 500. Default: `50`. |
| `includeFields` | text | `query` | Fields to return. Leave empty for all. Comma-separated or a JSON array. |
| `additionalFields` | json-editor | `query`, `count`, `createTicket` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `recordId` | text | `get` (required), `delete` (required) | ID of the record. |
| `record` | json-editor | `create` (required), `update` (required), `createChild` (required) | Fields of the record. An update must include id. JSON. |
| `parentId` | text | `createChild` (required) | ID of the parent record. |
| `childName` | text | `createChild` (required) | Child collection, such as Notes. |
| `companyId` | text | `createTicket` (required) | ID of the company. |
| `ticketTitle` | text | `createTicket` (required) | Title of the ticket. |
| `ticketDescription` | textarea | `createTicket` | Description of the ticket. |
| `ticketStatus` | text | `createTicket` (required) | Status number. |
| `priority` | text | `createTicket` (required) | Priority number. |
| `queueId` | text | `createTicket` | ID of the queue. |
| `dueDateTime` | text | `createTicket` | Due date, in ISO 8601 format. |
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

- `{{this.state.steps.autotaskStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.autotaskStep.output.data}}` — the full result
- `{{this.state.steps.autotaskStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "AutotaskPlugin",
  "name": "autotaskStep",
  "setting": {
    "action": "query",
    "zoneUrl": "{{this.state.envData.AUTOTASK_ZONE_URL}}",
    "username": "your-username",
    "secret": "{{this.state.envData.AUTOTASK_SECRET}}",
    "integrationCode": "{{this.state.envData.AUTOTASK_INTEGRATION_CODE}}",
    "entity": "Tickets",
    "filter": "{{this.state.steps.previous.output.data.filter}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Autotask only allows deleting some entities.
