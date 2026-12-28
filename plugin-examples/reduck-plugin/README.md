# Reduck Plugin

Run Reduck browser scripts on a cloud browser or on your own paired browser. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@reduck-ai/n8n-nodes-reduck](https://www.npmjs.com/package/@reduck-ai/n8n-nodes-reduck) (#60). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ReduckPlugin
```

- npm package: `reduck-plugin-flow-requests`
- CDN (browser): https://unpkg.com/reduck-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/reduck-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ReduckPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Reduck API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `runScripts` (default) | Run scripts | `POST /api/runs` |
| `getRuns` | Get runs of a batch | `GET /api/runs` |
| `listScripts` | List scripts of an owner | `GET /api/scripts/{handle}` |
| `listDevices` | List paired browsers | `GET /api/devices` |
| `getMe` | Get my account | `GET /api/me` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `scripts` | json-editor | `runScripts` (required) | JSON array such as [{"handle":"reduck","host":"search.brave.com","slug":"search","args":{"query":"n8n"}}]. JSON. |
| `browser` | select | `runScripts` | Where the script runs. One of `cloud`, `device`. Default: `cloud`. |
| `deviceId` | text | `runScripts` | ID of your paired browser. Only for device runs. |
| `additionalFields` | json-editor | `runScripts`, `getRuns`, `listScripts` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `batchId` | text | `getRuns` (required) | Batch ID returned by Run scripts. |
| `handle` | text | `listScripts` (required) | Owner of the scripts, such as reduck. |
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
  "type": "ReduckPlugin",
  "name": "reduckStep",
  "setting": {
    "action": "runScripts",
    "apiKey": "{{this.state.envData.REDUCK_API_KEY}}",
    "scripts": "{{this.state.steps.previous.output.data.scripts}}"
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
- A run is finished when its `finished_at` is set. Repeat `getRuns` until then.

See `skill.md` for the machine-readable description used by AI agents.
