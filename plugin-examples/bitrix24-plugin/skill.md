# Skill: Bitrix24 Plugin

**Name:** Bitrix24Plugin  
**Version:** 1.0.0  
**npm package:** bitrix24-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/bitrix24-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/bitrix24-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** Bitrix24Plugin

---

## Description

Manage Bitrix24 leads, deals, contacts and companies, or call any REST method. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Create a lead or deal from a form.
- Find or update a contact.
- Call any Bitrix24 REST method.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `webhookUrl` | text | yes | Inbound webhook URL, such as https://company.bitrix24.com/rest/1/code/. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `create` (default) | Create CRM record | `POST /crm.{entity}.add.json` |
| `get` | Get CRM record | `POST /crm.{entity}.get.json` |
| `list` | List CRM records | `POST /crm.{entity}.list.json` |
| `update` | Update CRM record | `POST /crm.{entity}.update.json` |
| `delete` | Delete CRM record | `POST /crm.{entity}.delete.json` |
| `listFields` | List CRM fields | `POST /crm.{entity}.fields.json` |
| `createTask` | Create task | `POST /tasks.task.add.json` |
| `callMethod` | Call REST method | `POST /{method}.json` |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `entity` | select | `create` (required), `get` (required), `list` (required), `update` (required), `delete` (required), `listFields` (required) | Kind of CRM record. One of `deal`, `lead`, `contact`, `company`. Default: `deal`. |
| `recordFields` | json-editor | `create` (required), `update` (required) | Fields such as {"TITLE":"New deal","OPPORTUNITY":100}. JSON. |
| `recordId` | text | `get` (required), `update` (required), `delete` (required) | ID of the record. |
| `filter` | json-editor | `list` | Filter such as {">OPPORTUNITY":100}. JSON. |
| `select` | text | `list` | Fields to return, such as ID,TITLE. Comma-separated or a JSON array. |
| `order` | json-editor | `list` | Sort order, such as {"ID":"DESC"}. JSON. |
| `start` | text | `list` | Records to skip, in steps of 50. |
| `taskTitle` | text | `createTask` (required) | Title of the task. |
| `taskDescription` | textarea | `createTask` | Description of the task. |
| `responsibleId` | text | `createTask` (required) | User ID of the person responsible. |
| `deadline` | text | `createTask` | Deadline, in ISO 8601 format. |
| `method` | text | `callMethod` (required) | REST method, such as crm.item.list. |
| `params` | json-editor | `callMethod` | Parameters of the method. JSON. Default: `{}`. |

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.bitrix24Step.output.ok}}` — whether the action succeeded
- `{{this.state.steps.bitrix24Step.output.data}}` — the full result
- `{{this.state.steps.bitrix24Step.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "Bitrix24Plugin",
  "name": "bitrix24Step",
  "setting": {
    "action": "create",
    "webhookUrl": "{{this.state.envData.BITRIX24_WEBHOOK_URL}}",
    "entity": "deal",
    "recordFields": "{{this.state.steps.previous.output.data.recordFields}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- The webhook URL contains a secret code, so treat it like a password.
