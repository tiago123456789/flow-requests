import { beforeEach, describe, expect, it } from "@jest/globals";
import MongoDbBulkPlugin from "../src/index";

const calls: any[] = [];
let connectError: Error | undefined;
class FakeId { constructor(readonly hex: string) {} toJSON() { return this.hex; } }
const record = (name: string, value: any) => async (...args: any[]) => { calls.push([name, ...args]); return value; };
const collection = {
  insertMany: record("insertMany", { insertedCount: 1, insertedIds: { 0: new FakeId("a") } }),
  updateMany: record("updateMany", { matchedCount: 2, modifiedCount: 1 }),
  deleteMany: record("deleteMany", { deletedCount: 3 }),
  bulkWrite: record("bulkWrite", { insertedCount: 1, deletedCount: 1 }),
  find: (...args: any[]) => { calls.push(["find", ...args]); return { toArray: async () => [{ _id: new FakeId("b"), at: new Date(0) }] }; },
};
class FakeClient {
  constructor(uri: string) { calls.push(["new", uri]); }
  async connect() { if (connectError) throw connectError; }
  db(name: string) { calls.push(["db", name]); return { collection: () => collection }; }
  async close() { calls.push(["close"]); }
}
class TestPlugin extends MongoDbBulkPlugin {
  protected override async libraries() { return { MongoClient: FakeClient, ObjectId: FakeId }; }
}
const uri = "mongodb://user:pass@db.test";
const run = (settings: any) =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { connectionString: uri, database: "shop", collection: "items", ...settings } } as any);
const named = (name: string) => calls.find(([call]) => call === name);
const id = "64b7f0f0f0f0f0f0f0f0f0f0";

describe("MongoDbBulkPlugin", () => {
  beforeEach(() => { calls.length = 0; connectError = undefined; });

  it("inserts documents with converted IDs and dates", async () => {
    const result = await run({ action: "insertMany", documents: JSON.stringify([{ _id: id, other: id, at: "2026-01-01" }]), dateFields: "at" });
    expect(result).toEqual({ ok: true, data: { insertedCount: 1, insertedIds: { 0: "a" } } });
    const [document] = named("insertMany")[1];
    expect(document._id).toBeInstanceOf(FakeId);
    expect(document.other).toBe(id);
    expect(document.at).toEqual(new Date("2026-01-01"));
    expect(calls.at(-1)).toEqual(["close"]);
  });

  it("updates, deletes and runs bulk writes", async () => {
    expect(await run({ action: "updateMany", filter: '{"a":1}', update: '{"$set":{"b":2}}', upsert: "true" })).toMatchObject({ data: { modifiedCount: 1 } });
    expect(named("updateMany").slice(1)).toEqual([{ a: 1 }, { $set: { b: 2 } }, { upsert: true }]);
    expect(await run({ action: "deleteMany", filter: JSON.stringify({ _id: { $in: [id] } }) })).toMatchObject({ data: { deletedCount: 3 } });
    expect(named("deleteMany")[1]._id.$in[0]).toBeInstanceOf(FakeId);
    expect(await run({ action: "bulkWrite", operations: '[{"deleteOne":{"filter":{"a":1}}}]', ordered: "false" })).toMatchObject({ data: { deletedCount: 1 } });
    expect(named("bulkWrite")[2]).toEqual({ ordered: false });
  });

  it("finds documents and returns plain values", async () => {
    expect(await run({ action: "find", sort: '{"at":-1}' })).toEqual({ ok: true, data: [{ _id: "b", at: "1970-01-01T00:00:00.000Z" }] });
    expect(named("find")[2]).toMatchObject({ sort: { at: -1 }, limit: 50, skip: 0 });
  });

  it("refuses an empty filter unless it is allowed", async () => {
    expect(await run({ action: "deleteMany", filter: "{}" })).toMatchObject({ ok: false });
    expect(calls).toEqual([]);
    expect(await run({ action: "deleteMany", filter: "{}", allowEmptyFilter: "true" })).toMatchObject({ ok: true });
  });

  it("rejects bad input and hides the connection string", async () => {
    expect(await run({ action: "insertMany", documents: "[]" })).toMatchObject({ ok: false });
    expect(await run({ action: "insertMany", documents: '[{"at":"nope"}]', dateFields: "at" })).toMatchObject({ ok: false });
    connectError = new Error(`cannot reach ${uri}`);
    const result: any = await run({ action: "find" });
    expect(result).toEqual({ ok: false, error: "cannot reach ***" });
  });
});
