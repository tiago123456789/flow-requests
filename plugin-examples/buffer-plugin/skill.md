# Skill: Buffer Plugin

**Name:** BufferPlugin  
**Version:** 1.0.0  
**npm package:** buffer-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/buffer-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/buffer-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** BufferPlugin

---

## Description

Create posts and ideas in Buffer and list organizations and channels. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Queue or schedule a social media post.
- Save a content idea for later.
- Find the channel IDs of a Buffer account.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Buffer API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `createPost` (default) | Create post | `POST /graphql` |
| `createIdea` | Create idea | `POST /graphql` |
| `listOrganizations` | List organizations | `POST /graphql` |
| `listChannels` | List channels | `POST /graphql` |
| `graphql` | Run GraphQL query | `POST /graphql` |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `channelId` | text | `createPost` (required) | Channel ID. List channels returns it. |
| `postText` | textarea | `createPost` | Text of the post. |
| `shareMode` | select | `createPost` | Add to the queue, or publish at a specific time. One of `addToQueue`, `customScheduled`. Default: `addToQueue`. |
| `schedulingType` | select | `createPost` | Publish automatically, or send a reminder. One of `automatic`, `notification`. Default: `automatic`. |
| `dueAt` | text | `createPost` | Publish time in ISO 8601 format. Needed for customScheduled. |
| `assets` | json-editor | `createPost` | JSON array such as [{"image":{"url":"https://..."}}] or [{"video":{"url":"https://..."}}]. JSON. Default: `[]`. |
| `metadata` | json-editor | `createPost` | Settings some channels need, such as {"instagram":{"type":"post"}}. JSON. |
| `organizationId` | text | `createIdea` (required), `listChannels` (required) | Organization ID. List organizations returns it. |
| `ideaTitle` | text | `createIdea` | Title of the idea. |
| `ideaText` | textarea | `createIdea` (required) | Text of the idea. |
| `graphql` | code-editor | `graphql` (required) | Query or mutation to run. |
| `variables` | json-editor | `graphql` | GraphQL variables object. JSON. |

## Output shape

`data` is the service's response, unchanged.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason", "status": 401 }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.bufferStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.bufferStep.output.data}}` — the full result
- `{{this.state.steps.bufferStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "BufferPlugin",
  "name": "bufferStep",
  "setting": {
    "action": "createPost",
    "apiKey": "{{this.state.envData.BUFFER_API_KEY}}",
    "channelId": "{{this.state.steps.previous.output.data.channelId}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
