# Skill: Zscaler AI Guard Plugin

**Name:** ZscalerAiGuardPlugin  
**Version:** 1.0.0  
**npm package:** zscaler-ai-guard-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/zscaler-ai-guard-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/zscaler-ai-guard-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** ZscalerAiGuardPlugin

---

## Description

Scan prompts and AI responses for security and policy problems with Zscaler AI Guard. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Check a prompt before it reaches an AI model.
- Check a model's answer before it is sent to a user.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | AI Guard API key. |
| `cloud` | text | yes | Zscaler cloud, such as us1. Default: `us1`. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `scanPrompt` (default) | Scan prompt | `POST /v1/detection/resolve-and-execute-policy` |
| `scanResponse` | Scan AI response | `POST /v1/detection/resolve-and-execute-policy` |
| `scanPromptWithPolicy` | Scan prompt with a policy | `POST /v1/detection/execute-policy` |
| `scanResponseWithPolicy` | Scan AI response with a policy | `POST /v1/detection/execute-policy` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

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

## Output shape

`data.action` is `ALLOW`, `DETECT` or `BLOCK`. A blocked text is a successful scan, so check this value in the next step.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.zscalerAiGuardStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.zscalerAiGuardStep.output.data}}` — the full result
- `{{this.state.steps.zscalerAiGuardStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
