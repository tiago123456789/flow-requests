import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

class MongoDbBulkPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. MongoDB needs TCP sockets, so the driver loads only on the server. */
  protected async libraries(): Promise<{ MongoClient: any; ObjectId: any }> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { MongoClient, ObjectId } = await import(/* webpackIgnore: true */ "mongodb");
    return { MongoClient, ObjectId };
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    if (action === "updateMany" || action === "deleteMany") {
      if (!Object.keys(v.filter).length && !v.allowEmptyFilter) {
        return { ok: false, error: "The filter is empty and would match every document. Set allowEmptyFilter to true to allow this." };
      }
    }
    for (const field of ["documents", "operations"]) {
      if (v[field] !== undefined && (!Array.isArray(v[field]) || !v[field].length)) {
        return { ok: false, error: `"${field}" must be a JSON array with at least one item.` };
      }
    }
    const { MongoClient, ObjectId } = await this.libraries();
    const ids = (value: any) => (v.convertIds ? convertIds(value, ObjectId) : value);
    const client = new MongoClient(v.connectionString, { serverSelectionTimeoutMS: 15000 });
    try {
      await client.connect();
      const collection = client.db(v.database).collection(v.collection);
      switch (action) {
        case "insertMany":
          return { ok: true, data: plain(await collection.insertMany(ids(v.documents).map((item: any) => withDates(item, v.dateFields)), { ordered: v.ordered })) };
        case "updateMany":
          return { ok: true, data: plain(await collection.updateMany(ids(v.filter), v.update, { upsert: v.upsert })) };
        case "deleteMany":
          return { ok: true, data: plain(await collection.deleteMany(ids(v.filter))) };
        case "bulkWrite": {
          const { insertedCount, matchedCount, modifiedCount, deletedCount, upsertedCount, insertedIds, upsertedIds } =
            await collection.bulkWrite(ids(v.operations), { ordered: v.ordered });
          return { ok: true, data: plain({ insertedCount, matchedCount, modifiedCount, deletedCount, upsertedCount, insertedIds, upsertedIds }) };
        }
      }
      const documents = await collection
        .find(ids(v.filter ?? {}), { projection: v.projection, sort: v.sort, limit: v.limit, skip: v.skip })
        .toArray();
      return { ok: true, data: plain(documents) };
    } finally {
      await client.close().catch(() => {});
    }
  }
}

/** Driver results hold ObjectId and Date values. JSON turns them into strings for the next step. */
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));

/** Converts 24-character hexadecimal strings found under any `_id` key, including `{ _id: { $in: [...] } }`. */
function convertIds(value: any, ObjectId: any, insideId = false): any {
  if (Array.isArray(value)) return value.map((item) => convertIds(item, ObjectId, insideId));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, convertIds(item, ObjectId, key === "_id" || (insideId && key.startsWith("$")))])
    );
  }
  return insideId && typeof value === "string" && /^[0-9a-f]{24}$/i.test(value) ? new ObjectId(value) : value;
}

function withDates(document: any, fields: string[] = []) {
  const copy = { ...document };
  for (const field of fields) {
    if (copy[field] === undefined || copy[field] === null) continue;
    const date = new Date(copy[field]);
    if (Number.isNaN(date.getTime())) throw new Error(`"${field}" is not a valid date.`);
    copy[field] = date;
  }
  return copy;
}

export default MongoDbBulkPlugin;
