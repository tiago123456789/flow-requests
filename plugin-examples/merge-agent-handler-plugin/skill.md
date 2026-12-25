# Skill: Merge Agent Handler Plugin

**Name:** MergeAgentHandlerPlugin  
**Version:** 1.0.0  
**npm package:** merge-agent-handler-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/merge-agent-handler-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/merge-agent-handler-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** MergeAgentHandlerPlugin

---

## Description

Find and run third-party tools for registered users with Merge Agent Handler. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Run a tool, such as creating a ticket, on behalf of a user.
- Search the tools of a tool pack.
- Manage registered users and their connections.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Merge Agent Handler API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `searchTools` | Search tools | `POST /tool-packs/{toolPackId}/registered-users/{registeredUserId}/search` |
| `runTool` (default) | Run tool | `POST /tool-packs/{toolPackId}/registered-users/{registeredUserId}/mcp` |
| `listTools` | List tools | `POST /tool-packs/{toolPackId}/registered-users/{registeredUserId}/mcp` |
| `listToolPacks` | List tool packs | `GET /tool-packs/` |
| `getToolPack` | Get tool pack | `GET /tool-packs/{toolPackId}/` |
| `listUsers` | List registered users | `GET /registered-users` |
| `createUser` | Create registered user | `POST /registered-users` |
| `getUser` | Get registered user | `GET /registered-users/{registeredUserId}` |
| `deleteUser` | Delete registered user | `DELETE /registered-users/{registeredUserId}` |
| `createLinkToken` | Create link token | `POST /registered-users/{registeredUserId}/link-token` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `toolPackId` | text | `searchTools` (required), `runTool` (required), `listTools` (required), `getToolPack` (required) | ID of the tool pack. |
| `registeredUserId` | text | `searchTools` (required), `runTool` (required), `listTools` (required), `getUser` (required), `deleteUser` (required), `createLinkToken` (required) | ID of the registered user. |
| `intent` | text | `searchTools` (required) | What you want to do, in plain language. |
| `limit` | text | `searchTools` | Maximum number of results to return. |
| `additionalFields` | json-editor | `searchTools`, `listToolPacks`, `listUsers`, `createUser`, `createLinkToken` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `toolName` | text | `runTool` (required) | Name of the tool, as returned by Search tools. |
| `toolArguments` | json-editor | `runTool` | Arguments of the tool. JSON. Default: `{}`. |
| `originUserId` | text | `createUser` (required) | Your own ID for the user. |
| `originUserName` | text | `createUser` (required) | Name of the user. |
| `userType` | select | `createUser` | Type of user. One of `HUMAN`, `SYSTEM`. Default: `HUMAN`. |
| `connector` | text | `createLinkToken` | Connector slug, such as jira. |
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

- `{{this.state.steps.mergeAgentHandlerStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.mergeAgentHandlerStep.output.data}}` — the full result
- `{{this.state.steps.mergeAgentHandlerStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "MergeAgentHandlerPlugin",
  "name": "mergeAgentHandlerStep",
  "setting": {
    "action": "runTool",
    "apiKey": "{{this.state.envData.MERGE_AGENT_HANDLER_API_KEY}}",
    "toolPackId": "{{this.state.steps.previous.output.data.toolPackId}}",
    "registeredUserId": "{{this.state.steps.previous.output.data.registeredUserId}}",
    "toolName": "{{this.state.steps.previous.output.data.toolName}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
