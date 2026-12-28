# Skill: Qdrant Plugin

**Name:** QdrantPlugin  
**Version:** 1.0.0  
**npm package:** qdrant-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/qdrant-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/qdrant-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** QdrantPlugin

---

## Description

Store, search and manage vectors in a Qdrant vector database. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Search similar items by vector.
- Save embeddings with their payload.
- Manage Qdrant collections.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `baseUrl` | text | yes | Qdrant URL. Default: `http://localhost:6333`. |
| `apiKey` | text | no | Qdrant API key, if required. |

## Actions (`action`)

| Action | What it does | Request |
|---|---|---|
| `query` (default) | Search points | `POST /collections/{collection}/points/query` |
| `upsert` | Save points | `PUT /collections/{collection}/points` |
| `getPoint` | Get point | `GET /collections/{collection}/points/{pointId}` |
| `scroll` | List points | `POST /collections/{collection}/points/scroll` |
| `count` | Count points | `POST /collections/{collection}/points/count` |
| `setPayload` | Update payload | `POST /collections/{collection}/points/payload` |
| `deletePoints` | Delete points by ID | `POST /collections/{collection}/points/delete` |
| `deleteByFilter` | Delete points by filter | `POST /collections/{collection}/points/delete` |
| `listCollections` | List collections | `GET /collections` |
| `getCollection` | Get collection | `GET /collections/{collection}` |
| `createCollection` | Create collection | `PUT /collections/{collection}` |
| `deleteCollection` | Delete collection | `DELETE /collections/{collection}` |
| `customRequest` | Custom API request | Any path on the service |

## Settings per action

| Setting | Type | Used by | Description |
|---|---|---|---|
| `collection` | text | most actions | Name of the collection. |
| `queryVector` | json-editor | `query` (required) | Vector as a JSON array, or a point ID. JSON. |
| `filter` | json-editor | `query`, `scroll`, `count`, `setPayload`, `deleteByFilter` (required) | Qdrant filter, such as {"must":[{"key":"city","match":{"value":"London"}}]}. JSON. |
| `limit` | text | `query`, `scroll` | Maximum number of results to return. |
| `withPayload` | select | `query`, `scroll` | Whether to return the payload. `true` or `false`. Default: `true`. |
| `withVector` | select | `query`, `scroll` | Whether to return the vector. `true` or `false`. Default: `false`. |
| `additionalFields` | json-editor | `query`, `upsert`, `scroll`, `count`, `setPayload`, `deletePoints`, `deleteByFilter`, `createCollection` | Optional JSON object with any other parameters the API accepts for this action. JSON. |
| `points` | json-editor | `upsert` (required) | JSON array of points with id, vector and payload. JSON. |
| `pointId` | text | `getPoint` (required) | ID of the point. |
| `scrollOffset` | text | `scroll` | Point ID to continue from, as returned in next_page_offset. |
| `payload` | json-editor | `setPayload` (required) | Values to set. JSON. |
| `pointIds` | json-editor | `setPayload`, `deletePoints` (required) | JSON array of point IDs. JSON. |
| `vectorSize` | text | `createCollection` (required) | Number of dimensions of the vectors. |
| `distance` | select | `createCollection` | How vectors are compared. One of `Cosine`, `Dot`, `Euclid`, `Manhattan`. Default: `Cosine`. |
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

- `{{this.state.steps.qdrantStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.qdrantStep.output.data}}` — the full result
- `{{this.state.steps.qdrantStep.output.error}}` — the error message on failure

## Example flow snippet

```json
{
  "type": "QdrantPlugin",
  "name": "qdrantStep",
  "setting": {
    "action": "query",
    "baseUrl": "{{this.state.envData.QDRANT_BASE_URL}}",
    "collection": "{{this.state.steps.previous.output.data.collection}}",
    "queryVector": "{{this.state.steps.previous.output.data.queryVector}}"
  }
}
```

## Constraints and caveats

- If the service blocks browser requests (CORS), run the flow with `run-flow-request-remotely`.
- Binary responses are returned as `{ base64, mimeType, fileName }`.
- Keep credentials in environment variables, not in the flow.
- `customRequest` always uses the configured base URL; only the path, query and JSON body can change.
- `additionalFields` is merged into the JSON body, or into the query string for GET actions.
