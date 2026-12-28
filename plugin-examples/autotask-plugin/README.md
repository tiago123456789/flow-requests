# Autotask Plugin

Query, create and update tickets, companies, contacts and any other entity in Autotask PSA. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-autotask](https://www.npmjs.com/package/n8n-nodes-autotask) (#99). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
AutotaskPlugin
```

- npm package: `autotask-plugin-flow-requests`
- CDN (browser): https://unpkg.com/autotask-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/autotask-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `AutotaskPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `zoneUrl` | text | yes | Address of your zone, such as https://webservices6.autotask.net/atservicesrest. |
| `username` | text | yes | API user name. |
| `secret` | text | yes | API user secret. |
| `integrationCode` | text | yes | API integration code (tracking identifier). |

## Actions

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

## Action settings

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
- Autotask only allows deleting some entities.

See `skill.md` for the machine-readable description used by AI agents.
