# Zscaler AI Guard Plugin

Scan prompts and AI responses for security and policy problems with Zscaler AI Guard. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@bdzscaler/n8n-nodes-aiguard](https://www.npmjs.com/package/@bdzscaler/n8n-nodes-aiguard) (#83). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ZscalerAiGuardPlugin
```

- npm package: `zscaler-ai-guard-plugin-flow-requests`
- CDN (browser): https://unpkg.com/zscaler-ai-guard-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/zscaler-ai-guard-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ZscalerAiGuardPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | AI Guard API key. |
| `cloud` | text | yes | Zscaler cloud, such as us1. Default: `us1`. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `scanPrompt` (default) | Scan prompt | `POST /v1/detection/resolve-and-execute-policy` |
| `scanResponse` | Scan AI response | `POST /v1/detection/resolve-and-execute-policy` |
| `scanPromptWithPolicy` | Scan prompt with a policy | `POST /v1/detection/execute-policy` |
| `scanResponseWithPolicy` | Scan AI response with a policy | `POST /v1/detection/execute-policy` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `content` | textarea | `scanPrompt` (required), `scanResponse` (required), `scanPromptWithPolicy` (required), `scanResponseWithPolicy` (required) | Text to scan. |
| `transactionId` | text | `scanPrompt`, `scanResponse`, `scanPromptWithPolicy`, `scanResponseWithPolicy` | Your own ID that links a prompt and its response. |
| `additionalFields` | json-editor | `scanPrompt`, `scanResponse`, `scanPromptWithPolicy`, `scanResponseWithPolicy` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `policyId` | text | `scanPromptWithPolicy` (required), `scanResponseWithPolicy` (required) | ID of the policy to apply. |
| `requestMethod` | select | `customRequest` (required) | HTTP method for the custom request. One of `GET`, `POST`, `PUT`, `PATCH`, `DELETE`. Default: `GET`. |
| `requestPath` | text | `customRequest` (required) | Path on the service, starting with a slash, such as /v1/items. |
| `requestQuery` | json-editor | `customRequest` | Optional JSON object of query parameters. JSON. |
| `requestBody` | json-editor | `customRequest` | Optional JSON body. Ignored for GET requests. JSON. |

## Output

`data.action` is `ALLOW`, `DETECT` or `BLOCK`. A blocked text is a successful scan, so check this value in the next step.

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
  "type": "ZscalerAiGuardPlugin",
  "name": "zscalerAiGuardStep",
  "setting": {
    "action": "scanPrompt",
    "apiKey": "{{this.state.envData.ZSCALER_AI_GUARD_API_KEY}}",
    "cloud": "us1",
    "content": "{{this.state.steps.previous.output.data.content}}"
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
