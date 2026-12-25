# Skill: Browserflow for LinkedIn Plugin

**Name:** BrowserflowPlugin  
**Version:** 1.0.0  
**npm package:** browserflow-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/browserflow-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/browserflow-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** BrowserflowPlugin

---

## Description

Automate LinkedIn profile lookups, invites and messages with Browserflow. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Read data from a LinkedIn profile.
- Send a connection invite or message.
- Collect profiles from a search or from post comments.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `apiKey` | text | yes | Browserflow API key. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `getProfile` (default) | Get profile data | `POST /linkedin-profile-data` |
| `checkConnection` | Check connection status | `POST /linkedin-check-connection-status` |
| `sendInvite` | Send connection invite | `POST /linkedin-connection-invite` |
| `sendMessage` | Send message | `POST /linkedin-send-message` |
| `getChatHistory` | Get chat history | `POST /linkedin-get-chat-history` |
| `listConnections` | List connections | `POST /linkedin-list-connections` |
| `scrapeSearch` | Collect profiles from a search | `POST /linkedin-scrape-profiles-from-search` |
| `scrapeCommenters` | Collect profiles from post comments | `POST /linkedin-scrape-profiles-from-post-comments` |
| `scrapePosts` | Collect posts of a profile | `POST /linkedin-scrape-posts` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `linkedinUrl` | text | `getProfile` (required), `checkConnection` (required), `sendInvite` (required), `sendMessage` (required), `getChatHistory` (required), `scrapePosts` (required) | Profile or page URL. |
| `additionalFields` | json-editor | `getProfile`, `checkConnection`, `sendInvite`, `sendMessage`, `getChatHistory`, `listConnections`, `scrapeSearch`, `scrapeCommenters`, `scrapePosts` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `inviteMessage` | textarea | `sendInvite` | Note to include with the invite. |
| `message` | textarea | `sendMessage` (required) | Message text to send. |
| `nrOfMessages` | text | `getChatHistory` | Number of messages to return. |
| `limit` | text | `listConnections`, `scrapePosts` | Maximum number of results to return. |
| `offset` | text | `listConnections`, `scrapePosts` | Number of results to skip. |
| `filter` | text | `listConnections` | Order or filter of the connections, as accepted by Browserflow. |
| `category` | text | `scrapeSearch` | Kind of search, such as person or company. |
| `searchTerm` | text | `scrapeSearch` | Text to search for. |
| `searchUrl` | text | `scrapeSearch` | LinkedIn search results URL, used instead of a search term. |
| `startPage` | text | `scrapeSearch` | First results page. |
| `postUrl` | text | `scrapeCommenters` (required) | URL of the LinkedIn post. |
| `addComments` | select | `scrapeCommenters` | Whether to include the comment text. `true` or `false`. |
| `commentsOffset` | text | `scrapeCommenters` | Comments to skip. |
| `commentsLimit` | text | `scrapeCommenters` | Maximum number of comments. |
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

- `{{this.state.steps.browserflowStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.browserflowStep.output.data}}` — the full result
- `{{this.state.steps.browserflowStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "BrowserflowPlugin",
  "name": "browserflowStep",
  "setting": {
    "action": "getProfile",
    "apiKey": "{{this.state.envData.BROWSERFLOW_API_KEY}}",
    "linkedinUrl": "{{this.state.steps.previous.output.data.linkedinUrl}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
- Long jobs: add `{"use_polling":true}` or `{"callback_url":"https://..."}` to `additionalFields`.
