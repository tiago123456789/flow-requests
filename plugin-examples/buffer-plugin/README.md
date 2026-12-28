# Buffer Plugin

Create posts and ideas in Buffer and list organizations and channels. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@bufferapp/n8n-nodes-buffer](https://www.npmjs.com/package/@bufferapp/n8n-nodes-buffer) (#15). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
BufferPlugin
```

- npm package: `buffer-plugin-flow-requests`
- CDN (browser): https://unpkg.com/buffer-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/buffer-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `BufferPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Buffer API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `createPost` (default) | Create post | `POST /graphql` |
| `createIdea` | Create idea | `POST /graphql` |
| `listOrganizations` | List organizations | `POST /graphql` |
| `listChannels` | List channels | `POST /graphql` |
| `graphql` | Run GraphQL query | `POST /graphql` |

## Action settings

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
  "type": "BufferPlugin",
  "name": "bufferStep",
  "setting": {
    "action": "createPost",
    "apiKey": "{{this.state.envData.BUFFER_API_KEY}}",
    "channelId": "{{this.state.steps.previous.output.data.channelId}}"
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

See `skill.md` for the machine-readable description used by AI agents.
