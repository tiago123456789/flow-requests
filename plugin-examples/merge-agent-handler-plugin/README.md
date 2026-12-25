# Merge Agent Handler Plugin

Find and run third-party tools for registered users with Merge Agent Handler. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-merge](https://www.npmjs.com/package/n8n-nodes-merge) (#26). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
MergeAgentHandlerPlugin
```

- npm package: `merge-agent-handler-plugin-flow-requests`
- CDN (browser): https://unpkg.com/merge-agent-handler-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/merge-agent-handler-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `MergeAgentHandlerPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Merge Agent Handler API key. |

## Actions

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

## Action settings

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
