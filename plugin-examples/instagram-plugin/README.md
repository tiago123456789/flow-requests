# Instagram Plugin

Publish posts and reels, answer comments and send direct messages with the Instagram API. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community nodes [n8n-nodes-instagram-token](https://www.npmjs.com/package/n8n-nodes-instagram-token) (#29), [@mookielianhd/n8n-nodes-instagram](https://www.npmjs.com/package/@mookielianhd/n8n-nodes-instagram) (#36). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
InstagramPlugin
```

- npm package: `instagram-plugin-flow-requests`
- CDN (browser): https://unpkg.com/instagram-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/instagram-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `InstagramPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Use https://graph.facebook.com/v23.0 for Facebook Login tokens. Default: `https://graph.instagram.com/v23.0`. |
| `accessToken` | text | yes | Instagram access token. |
| `accountId` | text | yes | Professional account ID. Get my profile returns it as user_id. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `createImage` (default) | Create image container | `POST /{accountId}/media` |
| `createCarousel` | Create carousel container | `POST /{accountId}/media` |
| `createReel` | Create reel container | `POST /{accountId}/media` |
| `getContainerStatus` | Get container status | `GET /{containerId}` |
| `publish` | Publish container | `POST /{accountId}/media_publish` |
| `listMedia` | List my media | `GET /{accountId}/media` |
| `getMedia` | Get media | `GET /{mediaId}` |
| `listComments` | List comments | `GET /{mediaId}/comments` |
| `replyToComment` | Reply to comment | `POST /{commentId}/replies` |
| `hideComment` | Hide or show comment | `POST /{commentId}` |
| `deleteComment` | Delete comment | `DELETE /{commentId}` |
| `sendMessage` | Send direct message | `POST /me/messages` |
| `sendImageMessage` | Send image as direct message | `POST /me/messages` |
| `sendPrivateReply` | Reply to comment privately | `POST /me/messages` |
| `getMyProfile` | Get my profile | `GET /me` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `imageUrl` | text | `createImage` (required), `sendImageMessage` (required) | Public URL of a JPEG image. |
| `caption` | textarea | `createImage`, `createCarousel`, `createReel` | Optional caption shown with the media. |
| `isCarouselItem` | select | `createImage` | Whether this image is part of a carousel. `true` or `false`. |
| `additionalFields` | json-editor | `createImage`, `createCarousel`, `createReel`, `listMedia`, `getMedia`, `listComments`, `replyToComment`, `sendMessage`, `sendImageMessage`, `sendPrivateReply`, `getMyProfile` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `children` | text | `createCarousel` (required) | Container IDs of the carousel items, in order. |
| `videoUrl` | text | `createReel` (required) | Public URL of the video. |
| `coverUrl` | text | `createReel` | Public URL of the reel cover. |
| `shareToFeed` | select | `createReel` | Whether the reel also appears in the feed. `true` or `false`. |
| `containerId` | text | `getContainerStatus` (required), `publish` (required) | Container ID returned by a create action. |
| `containerFields` | text | `getContainerStatus` | Fields to return, separated by commas. Default: `status_code,status`. |
| `fields` | text | `listMedia`, `getMedia` | Fields to return, separated by commas. Default: `id,caption,media_type,media_url,permalink,timestamp`. |
| `limit` | text | `listMedia` | Maximum number of results to return. |
| `mediaId` | text | `getMedia` (required), `listComments` (required) | ID of the published media. |
| `commentFields` | text | `listComments` | Fields to return, separated by commas. Default: `id,text,username,timestamp`. |
| `commentId` | text | `replyToComment` (required), `hideComment` (required), `deleteComment` (required), `sendPrivateReply` (required) | ID of the comment. |
| `message` | textarea | `replyToComment` (required), `sendMessage` (required), `sendPrivateReply` (required) | Message text to send. |
| `hide` | select | `hideComment` (required) | Whether the comment is hidden. `true` or `false`. |
| `recipientId` | text | `sendMessage` (required), `sendImageMessage` (required) | Instagram-scoped ID of the person. |
| `profileFields` | text | `getMyProfile` | Fields to return, separated by commas. Default: `user_id,username,name,account_type,followers_count,media_count`. |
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
  "type": "InstagramPlugin",
  "name": "instagramStep",
  "setting": {
    "action": "createImage",
    "baseUrl": "{{this.state.envData.INSTAGRAM_BASE_URL}}",
    "accessToken": "{{this.state.envData.INSTAGRAM_ACCESS_TOKEN}}",
    "accountId": "your-accountId",
    "imageUrl": "{{this.state.steps.previous.output.data.imageUrl}}"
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
- Publishing takes two steps: create a container, wait until its status is `FINISHED`, then run `publish` with the container ID.

See `skill.md` for the machine-readable description used by AI agents.
