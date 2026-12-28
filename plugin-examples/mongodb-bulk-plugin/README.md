# MongoDB Bulk Plugin

Insert, update, delete and find many MongoDB documents in one step. One plugin covers all operations: pick one with the
**`action`** setting and the form shows the fields it needs.

Based on the n8n community node [@warnyin/n8n-nodes-mongo-bulk](https://www.npmjs.com/package/@warnyin/n8n-nodes-mongo-bulk) (#71). This is an independent implementation for Flow Requests.

## Library name

Use this exact value as the **Library Name** when installing the plugin in Flow
Requests:

```
MongoDbBulkPlugin
```

- npm package: `mongodb-bulk-plugin-flow-requests`
- CDN (browser): https://unpkg.com/mongodb-bulk-plugin-flow-requests@1.0.0/dist/bundle.js
- CDN (server): https://unpkg.com/mongodb-bulk-plugin-flow-requests@1.0.0/dist/deno-bundle.js

If these URLs return 404, this version has not been published yet.

## Installation

1. Build the plugin: `pnpm install && pnpm run build`
2. Publish it to npm, or host `dist/bundle.js` at a public URL.
3. In Flow Requests, open **Install Custom Plugins**.
4. Paste the bundle URL and enter the library name `MongoDbBulkPlugin`.
5. Click **Install**.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `connectionString` | text | yes | MongoDB URI, such as mongodb+srv://user:password@cluster.example.net. |
| `database` | text | yes | Name of the database. |

## Actions

| Action | What it does |
|---|---|
| `insertMany` (default) | Insert documents |
| `updateMany` | Update documents |
| `deleteMany` | Delete documents |
| `find` | Find documents |
| `bulkWrite` | Run bulk write |

## Action settings

| Setting | Type | Used by | Description |
|---|---|---|---|
| `collection` | text | `insertMany` (required), `updateMany` (required), `deleteMany` (required), `find` (required), `bulkWrite` (required) | Name of the collection. |
| `documents` | json-editor | `insertMany` (required) | JSON array of documents. JSON. |
| `ordered` | select | `insertMany`, `bulkWrite` | Whether to stop at the first error. `true` or `false`. Default: `true`. |
| `convertIds` | select | `insertMany`, `updateMany`, `deleteMany`, `find`, `bulkWrite` | Whether to turn _id values of 24 hexadecimal characters into ObjectId. `true` or `false`. Default: `true`. |
| `dateFields` | text | `insertMany` | Top-level fields to turn into dates. Comma-separated or a JSON array. |
| `filter` | json-editor | `updateMany` (required), `deleteMany` (required), `find` | MongoDB filter. JSON. |
| `update` | json-editor | `updateMany` (required) | Update such as {"$set":{"active":true}}. JSON. |
| `upsert` | select | `updateMany` | Whether to insert a document if none matches. `true` or `false`. Default: `false`. |
| `allowEmptyFilter` | select | `updateMany`, `deleteMany` | Whether an empty filter may change every document. `true` or `false`. Default: `false`. |
| `projection` | json-editor | `find` | Fields to return. JSON. |
| `sort` | json-editor | `find` | Sort order, such as {"createdAt":-1}. JSON. |
| `limit` | text | `find` | Maximum number of documents. Default: `50`. |
| `skip` | text | `find` | Documents to skip. Default: `0`. |
| `operations` | json-editor | `bulkWrite` (required) | JSON array of bulkWrite operations. JSON. |

## Output

`data` has the counts returned by MongoDB, or the list of documents for `find`.

```json
{ "ok": true, "data": {} }
```

On failure:

```json
{ "ok": false, "error": "Reason" }
```

Missing or invalid settings throw an error before anything runs.

## Example

```json
{
  "type": "MongoDbBulkPlugin",
  "name": "mongodbBulkStep",
  "setting": {
    "action": "insertMany",
    "connectionString": "{{this.state.envData.MONGODB_BULK_CONNECTION_STRING}}",
    "database": "your-database",
    "collection": "{{this.state.steps.previous.output.data.collection}}",
    "documents": "{{this.state.steps.previous.output.data.documents}}"
  }
}
```

## Development

- `pnpm install` — install dependencies
- `pnpm test` — run unit tests
- `pnpm run build` — produce `dist/bundle.js` and `dist/deno-bundle.js`

## Caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- `updateMany` and `deleteMany` refuse an empty filter unless `allowEmptyFilter` is `true`.

See `skill.md` for the machine-readable description used by AI agents.
