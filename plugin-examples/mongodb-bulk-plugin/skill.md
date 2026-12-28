# Skill: MongoDB Bulk Plugin

**Name:** MongoDbBulkPlugin  
**Version:** 1.0.0  
**npm package:** mongodb-bulk-plugin-flow-requests  
**CDN (browser):** https://unpkg.com/mongodb-bulk-plugin-flow-requests@1.0.0/dist/bundle.js  
**CDN (server):** https://unpkg.com/mongodb-bulk-plugin-flow-requests@1.0.0/dist/deno-bundle.js  
**Library name:** MongoDbBulkPlugin

---

## Description

Insert, update, delete and find many MongoDB documents in one step. Set `action` first; it decides which other settings are used.

## When to use this plugin

- Save a list of items in one operation.
- Update or delete many documents.
- Run a mixed bulk write.

## Connection settings

| Setting | Type | Required | Description |
|---|---|---|---|
| `connectionString` | text | yes | MongoDB URI, such as mongodb+srv://user:password@cluster.example.net. |
| `database` | text | yes | Name of the database. |

## Actions (`action`)

| Action | What it does |
|---|---|
| `insertMany` (default) | Insert documents |
| `updateMany` | Update documents |
| `deleteMany` | Delete documents |
| `find` | Find documents |
| `bulkWrite` | Run bulk write |

## Settings per action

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

## Output shape

`data` has the counts returned by MongoDB, or the list of documents for `find`.

```json
{ "ok": true, "data": {} }
```

Failure: `{ "ok": false, "error": "Reason" }`. Missing or invalid settings throw instead.

## How to reference output in downstream nodes

- `{{this.state.steps.mongodbBulkStep.output.ok}}` — whether the action succeeded
- `{{this.state.steps.mongodbBulkStep.output.data}}` — the full result
- `{{this.state.steps.mongodbBulkStep.output.error}}` — the error message on failure

## Example flow snippet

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

## Constraints and caveats

- Server-only: run flows that use this plugin with `run-flow-request-remotely`. The browser can configure the step but cannot execute it.
- Keep credentials in environment variables, not in the flow.
- `updateMany` and `deleteMany` refuse an empty filter unless `allowEmptyFilter` is `true`.
