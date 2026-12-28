# Linked API Plugin

Automate a LinkedIn account with Linked API: profiles, messages, invitations and search. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-linked-api](https://www.npmjs.com/package/n8n-nodes-linked-api) (#70). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
LinkedApiPlugin
```

- npm package: `linked-api-plugin-flow-requests`
- CDN (browser): https://unpkg.com/linked-api-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/linked-api-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `LinkedApiPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `linkedApiToken` | text | yes | Main token of your Linked API account. |
| `identificationToken` | text | yes | Token of the connected LinkedIn account. |

## Actions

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

## Action settings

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
- Every LinkedIn action starts a workflow and returns its `workflowId`. Call `getWorkflow` later to read the result.

See `skill.md` for the machine-readable description used by AI agents.
