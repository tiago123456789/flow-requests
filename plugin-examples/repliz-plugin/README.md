# Repliz Plugin

Schedule social media content and answer comments and chats with Repliz. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-repliz](https://www.npmjs.com/package/n8n-nodes-repliz) (#82). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ReplizPlugin
```

- npm package: `repliz-plugin-flow-requests`
- CDN (browser): https://unpkg.com/repliz-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/repliz-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ReplizPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Repliz API URL. Default: `https://api.repliz.com`. |
| `accessKey` | text | yes | Repliz access key. |
| `secretKey` | text | yes | Repliz secret key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `listAccounts` | List accounts | `GET /account` |
| `schedulePost` (default) | Schedule post | `POST /schedule` |
| `listSchedules` | List scheduled posts | `GET /schedule` |
| `getSchedule` | Get scheduled post | `GET /schedule/{scheduleId}` |
| `retrySchedule` | Retry scheduled post | `PUT /schedule/{scheduleId}/retry` |
| `deleteSchedule` | Delete scheduled post | `DELETE /schedule/{scheduleId}` |
| `listContent` | List published content | `GET /content` |
| `getContentStatistics` | Get content statistics | `GET /content/{contentId}/statistic` |
| `listComments` | List comments | `GET /comment` |
| `replyToComment` | Reply to comment | `POST /comment/{commentId}` |
| `listChats` | List chats | `GET /chat` |
| `listChatMessages` | List messages of a chat | `GET /chat/{chatId}/message` |
| `sendChatMessage` | Send chat message | `POST /chat/{chatId}/message` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `search` | text | `listAccounts`, `listSchedules`, `listContent`, `listComments`, `listChats` | Text to search for. |
| `additionalFields` | json-editor | `listAccounts`, `schedulePost`, `listSchedules`, `listContent`, `listComments`, `replyToComment`, `listChats`, `listChatMessages`, `sendChatMessage` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `accountId` | text | `schedulePost` (required) | ID of the connected account. List accounts returns it. |
| `scheduleAt` | text | `schedulePost` (required) | Publish time in ISO 8601 format. |
| `contentType` | text | `schedulePost` (required) | Kind of post, such as text, image, video, album or reel. |
| `title` | text | `schedulePost` | Title to show or save. |
| `description` | textarea | `schedulePost` | Description text. |
| `medias` | json-editor | `schedulePost` | JSON array of media objects in Repliz format. JSON. Default: `[]`. |
| `accountIds` | text | `listSchedules`, `listContent`, `listComments`, `listChats` | Account IDs to filter by. Comma-separated or a JSON array. |
| `statusFilter` | text | `listSchedules`, `listComments` | Only items with this status. |
| `scheduleId` | text | `getSchedule` (required), `retrySchedule` (required), `deleteSchedule` (required) | ID of the scheduled post. |
| `contentId` | text | `getContentStatistics` (required) | ID of the content. |
| `commentId` | text | `replyToComment` (required) | ID of the comment. |
| `message` | textarea | `replyToComment` (required), `sendChatMessage` (required) | Message text to send. |
| `chatId` | text | `listChatMessages` (required), `sendChatMessage` (required) | ID of the chat. |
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
  "type": "ReplizPlugin",
  "name": "replizStep",
  "setting": {
    "action": "schedulePost",
    "baseUrl": "{{this.state.envData.REPLIZ_BASE_URL}}",
    "accessKey": "your-accessKey",
    "secretKey": "{{this.state.envData.REPLIZ_SECRET_KEY}}",
    "accountId": "{{this.state.steps.previous.output.data.accountId}}",
    "scheduleAt": "{{this.state.steps.previous.output.data.scheduleAt}}",
    "contentType": "{{this.state.steps.previous.output.data.contentType}}"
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
