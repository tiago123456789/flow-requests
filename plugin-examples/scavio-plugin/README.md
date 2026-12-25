# Scavio Plugin

Get structured data from search engines, stores and social networks with Scavio. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [n8n-nodes-scavio](https://www.npmjs.com/package/n8n-nodes-scavio) (#40). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
ScavioPlugin
```

- npm package: `scavio-plugin-flow-requests`
- CDN (browser): https://unpkg.com/scavio-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/scavio-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `ScavioPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Scavio API key. |

## Actions

| Action | What it does | Request |
|---|---|---|
| `googleSearch` (default) | Google search | `POST /v2/google` |
| `googleNews` | Google News | `POST /v2/google/news` |
| `googleMaps` | Google Maps search | `POST /v2/google/maps/search` |
| `googleShopping` | Google Shopping | `POST /v2/google/shopping` |
| `amazonSearch` | Amazon search | `POST /v1/amazon/search` |
| `amazonProduct` | Amazon product | `POST /v1/amazon/product` |
| `walmartSearch` | Walmart search | `POST /v1/walmart/search` |
| `walmartProduct` | Walmart product | `POST /v1/walmart/product` |
| `youtubeSearch` | YouTube search | `POST /v2/youtube/search` |
| `youtubeTranscript` | YouTube transcript | `POST /v2/youtube/transcript` |
| `redditSearch` | Reddit search | `POST /v2/reddit/search` |
| `subredditPosts` | Subreddit posts | `POST /v2/reddit/subreddit/posts` |
| `redditPost` | Reddit post | `POST /v2/reddit/post` |
| `tiktokProfile` | TikTok profile | `POST /v2/tiktok/profile` |
| `instagramProfile` | Instagram profile | `POST /v2/instagram/profile` |
| `linkedinPerson` | LinkedIn person | `POST /v1/linkedin/person` |
| `linkedinCompany` | LinkedIn company | `POST /v1/linkedin/company` |
| `linkedinJobs` | LinkedIn job search | `POST /v1/linkedin/search/jobs` |
| `extractPage` | Extract web page | `POST /v1/extract` |
| `getUsage` | Get usage | `GET /v1/usage` |
| `customRequest` | Custom API request | Any path on the service |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `query` | text | `googleSearch` (required), `googleNews` (required), `googleMaps` (required), `googleShopping` (required), `amazonSearch` (required), `walmartSearch` (required), `redditSearch` (required) | Search text. |
| `additionalFields` | json-editor | most actions | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `asin` | text | `amazonProduct` (required) | Amazon product ID. |
| `productId` | text | `walmartProduct` (required) | ID of the product. |
| `searchText` | text | `youtubeSearch` (required), `linkedinJobs` (required) | Text to search for. |
| `videoId` | text | `youtubeTranscript` (required) | ID of the video. |
| `cursor` | text | `redditSearch` | Pagination cursor returned by the previous page. |
| `subreddit` | text | `subredditPosts` (required) | Subreddit name without r/. |
| `postId` | text | `redditPost` (required) | ID of the post, such as t3_1v6ngaf. |
| `username` | text | `tiktokProfile` (required), `instagramProfile` (required), `linkedinPerson` (required) | Public username. |
| `company` | text | `linkedinCompany` (required) | LinkedIn company name from its URL. |
| `jobLocation` | text | `linkedinJobs` | Location of the jobs. |
| `url` | text | `extractPage` (required) | Page address, starting with https://. |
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
  "type": "ScavioPlugin",
  "name": "scavioStep",
  "setting": {
    "action": "googleSearch",
    "apiKey": "{{this.state.envData.SCAVIO_API_KEY}}",
    "query": "{{this.state.steps.previous.output.data.query}}"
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
- Scavio has endpoints for hundreds of sites. Use `customRequest` with a path such as `/v1/ebay/product` for the others.

See `skill.md` for the machine-readable description used by AI agents.
