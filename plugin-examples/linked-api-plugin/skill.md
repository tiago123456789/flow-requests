# Skill: Linked API Plugin

**Name:** LinkedApiPlugin  
**Version:** 1.0.0  
**npm package:** linked-api-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/linked-api-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/linked-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** LinkedApiPlugin

---

## Description

Automate a LinkedIn account with Linked API: profiles, messages, invitations and search. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Read LinkedIn people or company pages.
- Send messages or connection requests.
- Run a custom Linked API workflow.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `linkedApiToken` | text | yes | Main token of your Linked API account. |
| `identificationToken` | text | yes | Token of the connected LinkedIn account. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `openPerson` (default) | Get person | `POST /workflows` |
| `openCompany` | Get company | `POST /workflows` |
| `openPost` | Get post | `POST /workflows` |
| `searchPeople` | Search people | `POST /workflows` |
| `searchCompanies` | Search companies | `POST /workflows` |
| `sendMessage` | Send message | `POST /workflows` |
| `sendConnectionRequest` | Send connection request | `POST /workflows` |
| `checkConnection` | Check connection status | `POST /workflows` |
| `runWorkflow` | Run custom workflow | `POST /workflows` |
| `getWorkflow` | Get workflow result | `GET /workflows/{workflowId}` |
| `cancelWorkflow` | Cancel workflow | `DELETE /workflows/{workflowId}` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `personUrl` | text | `openPerson` (required), `sendMessage` (required), `sendConnectionRequest` (required), `checkConnection` (required) | LinkedIn URL of the person. |
| `additionalFields` | json-editor | `openPerson`, `openCompany`, `openPost`, `searchPeople`, `searchCompanies`, `sendMessage`, `sendConnectionRequest`, `checkConnection` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `companyUrl` | text | `openCompany` (required) | LinkedIn URL of the company. |
| `postUrl` | text | `openPost` (required) | LinkedIn URL of the post. |
| `term` | text | `searchPeople`, `searchCompanies` | Text to search for. |
| `limit` | text | `searchPeople`, `searchCompanies` | Maximum number of results to return. |
| `filter` | json-editor | `searchPeople`, `searchCompanies` | Search filter, such as {"position":"CEO","locations":["London"]}. JSON. |
| `messageText` | textarea | `sendMessage` (required) | Text of the message. |
| `note` | textarea | `sendConnectionRequest` | Note sent with the request. |
| `email` | text | `sendConnectionRequest` | Email address. |
| `workflow` | json-editor | `runWorkflow` (required) | Workflow definition with its actionType. JSON. |
| `workflowId` | text | `getWorkflow` (required), `cancelWorkflow` (required) | Workflow ID returned when the action starts. |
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

- `{{this.state.steps.linkedApiStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.linkedApiStep.output.data}}` — the full result
- `{{this.state.steps.linkedApiStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "LinkedApiPlugin",
  "name": "linkedApiStep",
  "setting": {
    "action": "openPerson",
    "linkedApiToken": "{{this.state.envData.LINKED_API_LINKED_API_TOKEN}}",
    "identificationToken": "{{this.state.envData.LINKED_API_IDENTIFICATION_TOKEN}}",
    "personUrl": "{{this.state.steps.previous.output.data.personUrl}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Every LinkedIn action starts a workflow and returns its `workflowId`. Call `getWorkflow` later to read the result.
