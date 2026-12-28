# Skill: Reduck Plugin

**Name:** ReduckPlugin  
**Version:** 1.0.0  
**npm package:** reduck-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/reduck-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/reduck-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ReduckPlugin

---

## Description

Run Reduck browser scripts on a cloud browser or on your own paired browser. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Automate a site that has no API.
- Run a script from the Reduck library.
- Check the result of a run.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Reduck API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `runScripts` (default) | Run scripts | `POST /api/runs` |
| `getRuns` | Get runs of a batch | `GET /api/runs` |
| `listScripts` | List scripts of an owner | `GET /api/scripts/{handle}` |
| `listDevices` | List paired browsers | `GET /api/devices` |
| `getMe` | Get my account | `GET /api/me` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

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

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.reduckStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.reduckStep.output.data}}` — the full result
- `{{this.state.steps.reduckStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- A run is finished when its `finished_at` is set. Repeat `getRuns` until then.
