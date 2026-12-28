import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import QdrantPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  "api-key": "apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test";

interface Case {
  action: string;
  settings: Record<string, string>;
  method: string;
  url: string;
  body?: unknown;
  bodyType?: string;
}

const cases: Case[] = [
  {
    action: "query",
    settings: {
      collection: "collection value",
      queryVector: "{\"k\":\"v\"}",
      filter: "{\"k\":\"v\"}",
      limit: "7",
      withPayload: "true",
      withVector: "true",
    },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/query",
    body: {
      query: { k: "v" },
      filter: { k: "v" },
      limit: 7,
      with_payload: true,
      with_vector: true,
    },
  },
  {
    action: "upsert",
    settings: { collection: "collection value", points: "{\"k\":\"v\"}" },
    method: "PUT",
    url: "https://service.test/collections/collection%20value/points",
    body: {
      points: { k: "v" },
    },
  },
  {
    action: "getPoint",
    settings: { collection: "collection value", pointId: "pointId value" },
    method: "GET",
    url: "https://service.test/collections/collection%20value/points/pointId%20value",
  },
  {
    action: "scroll",
    settings: {
      collection: "collection value",
      filter: "{\"k\":\"v\"}",
      limit: "7",
      scrollOffset: "scrollOffset value",
      withPayload: "true",
      withVector: "true",
    },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/scroll",
    body: {
      filter: { k: "v" },
      limit: 7,
      offset: "scrollOffset value",
      with_payload: true,
      with_vector: true,
    },
  },
  {
    action: "count",
    settings: { collection: "collection value", filter: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/count",
    body: {
      filter: { k: "v" },
    },
  },
  {
    action: "setPayload",
    settings: {
      collection: "collection value",
      payload: "{\"k\":\"v\"}",
      pointIds: "{\"k\":\"v\"}",
      filter: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/payload",
    body: {
      payload: { k: "v" },
      points: { k: "v" },
      filter: { k: "v" },
    },
  },
  {
    action: "deletePoints",
    settings: { collection: "collection value", pointIds: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/delete",
    body: {
      points: { k: "v" },
    },
  },
  {
    action: "deleteByFilter",
    settings: { collection: "collection value", filter: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/collections/collection%20value/points/delete",
    body: {
      filter: { k: "v" },
    },
  },
  {
    action: "listCollections",
    settings: {},
    method: "GET",
    url: "https://service.test/collections",
  },
  {
    action: "getCollection",
    settings: { collection: "collection value" },
    method: "GET",
    url: "https://service.test/collections/collection%20value",
  },
  {
    action: "createCollection",
    settings: { collection: "collection value", vectorSize: "7", distance: "Cosine" },
    method: "PUT",
    url: "https://service.test/collections/collection%20value",
    body: {
      vectors: { size: 7, distance: "Cosine" },
    },
  },
  {
    action: "deleteCollection",
    settings: { collection: "collection value" },
    method: "DELETE",
    url: "https://service.test/collections/collection%20value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new QdrantPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("QdrantPlugin", () => {
  let fetchMock: jest.Mock<(url: string, init?: any) => Promise<Response>>;
  let response: () => Response;

  beforeEach(() => {
    response = () => json({ id: 1 });
    let calls = 0;
    fetchMock = jest.fn(async () =>
      tokenResponse && calls++ === 0 ? json(tokenResponse) : response()
    );
    (globalThis as any).fetch = fetchMock;
  });

  const lastRequest = () => fetchMock.mock.calls[fetchMock.mock.calls.length - 1]!;

  it("declares a valid config driven by the action setting", () => {
    const { name, type, properties } = plugin().getConfig();
    expect(name).toBe("QdrantPlugin");
    expect(type).toBe(name);
    expect(properties[0]!.name).toBe("action");
    expect(properties[0]!.options!.map((option) => option.value)).toEqual([
      ...cases.map(({ action }) => action),
      ...(hasCustomRequest ? ["customRequest"] : []),
    ]);
    expect(properties.every((property: any) => property.info)).toBe(true);
  });

  it.each(cases)("$action sends the expected request", async ({ action, settings, method, url, body, bodyType }) => {
    const result = await run({ ...connection, ...settings, action });
    expect(result).toEqual({ ok: true, data: { id: 1 } });

    const [requestedUrl, init] = lastRequest();
    expect(requestedUrl).toBe(url);
    expect(init.method).toBe(method);
    expect(init.headers).toMatchObject(expectedHeaders);
    if (body === undefined) {
      expect(init.body).toBeUndefined();
    } else if (bodyType === "multipart") {
      expect([...init.body.keys()].sort()).toEqual(Object.keys(body as object).sort());
    } else if (bodyType === "form") {
      expect([...new URLSearchParams(init.body).keys()]).toEqual(Object.keys(body as object));
    } else {
      expect(JSON.parse(init.body)).toEqual(body);
    }
  });

  it("rejects unknown actions and missing connection settings", async () => {
    await expect(run({ ...connection, action: "nope" })).rejects.toThrow(/unknown action/i);
    if (plugin().getConfig().properties.some((p) => p.required && p.name in connection && !p.default)) {
      await expect(run({ ...cases[0]!.settings, action: cases[0]!.action })).rejects.toThrow(/is required/);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns API and network failures as structured errors without secrets", async () => {
    const settings = { ...connection, ...cases[0]!.settings, action: cases[0]!.action };
    const secret = connection[secretSetting] ?? "none";
    response = () => json({ message: `denied for ${secret}` }, 401);
    const denied = await run(settings);
    expect(denied).toMatchObject({ ok: false, status: 401 });
    expect(denied.error).toContain("denied");
    if (secretSetting) expect(denied.error).not.toContain(secret);

    if (failureResponse) {
      fetchMock.mockImplementation(async () => json(failureResponse));
      expect((await run(settings)).ok).toBe(false);
    }
    fetchMock.mockRejectedValue(new Error("Network failure"));
    expect(await run(settings)).toMatchObject({ ok: false, error: "Network failure" });
  });

  (hasCustomRequest ? it : it.skip)("keeps custom requests on the configured service", async () => {
    const custom = { ...connection, action: "customRequest", requestMethod: "POST" };
    await run({ ...custom, requestPath: "/any/path", requestQuery: '{"q":1}', requestBody: '{"a":2}' });
    const [url, init] = lastRequest();
    expect(url.startsWith(`${baseUrl}/any/path?`)).toBe(true);
    expect(new URL(url).searchParams.get("q")).toBe("1");
    expect(JSON.parse(init.body)).toEqual({ a: 2 });

    for (const requestPath of ["https://evil.test/", "/../admin", "/%2e%2e/admin"]) {
      expect((await run({ ...custom, requestPath })).ok).toBe(false);
    }
  });
});
