import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ApifyPlugin from "../src/index";

const connection: Record<string, string> = {
  apiToken: "apiToken value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer apiToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiToken";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.apify.com/v2";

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
    action: "runActorAndGetItems",
    settings: {
      actorId: "actorId value",
      timeout: "7",
      memory: "7",
      limit: "7",
      actorInput: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.apify.com/v2/acts/actorId%20value/run-sync-get-dataset-items?timeout=7&memory=7&limit=7",
    body: { k: "v" },
  },
  {
    action: "runActor",
    settings: {
      actorId: "actorId value",
      timeout: "7",
      memory: "7",
      waitForFinish: "7",
      actorInput: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.apify.com/v2/acts/actorId%20value/runs?timeout=7&memory=7&waitForFinish=7",
    body: { k: "v" },
  },
  {
    action: "runTask",
    settings: {
      taskId: "taskId value",
      timeout: "7",
      memory: "7",
      waitForFinish: "7",
      actorInput: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.apify.com/v2/actor-tasks/taskId%20value/runs?timeout=7&memory=7&waitForFinish=7",
    body: { k: "v" },
  },
  {
    action: "scrapeWebsite",
    settings: { startUrls: "{\"k\":\"v\"}", maxPages: "7" },
    method: "POST",
    url: "https://api.apify.com/v2/acts/apify~website-content-crawler/run-sync-get-dataset-items",
    body: {
      startUrls: { k: "v" },
      maxCrawlPages: 7,
    },
  },
  {
    action: "getRun",
    settings: { runId: "runId value", waitForFinish: "7" },
    method: "GET",
    url: "https://api.apify.com/v2/actor-runs/runId%20value?waitForFinish=7",
  },
  {
    action: "getLastRun",
    settings: { actorId: "actorId value" },
    method: "GET",
    url: "https://api.apify.com/v2/acts/actorId%20value/runs/last",
  },
  {
    action: "abortRun",
    settings: { runId: "runId value" },
    method: "POST",
    url: "https://api.apify.com/v2/actor-runs/runId%20value/abort",
  },
  {
    action: "listRuns",
    settings: { limit: "7", offset: "7" },
    method: "GET",
    url: "https://api.apify.com/v2/actor-runs?limit=7&offset=7",
  },
  {
    action: "getItems",
    settings: { datasetId: "datasetId value", limit: "7", offset: "7" },
    method: "GET",
    url: "https://api.apify.com/v2/datasets/datasetId%20value/items?limit=7&offset=7",
  },
  {
    action: "getRecord",
    settings: { storeId: "storeId value", recordKey: "recordKey value" },
    method: "GET",
    url: "https://api.apify.com/v2/key-value-stores/storeId%20value/records/recordKey%20value",
  },
  {
    action: "setRecord",
    settings: {
      storeId: "storeId value",
      recordKey: "recordKey value",
      recordValue: "{\"k\":\"v\"}",
    },
    method: "PUT",
    url: "https://api.apify.com/v2/key-value-stores/storeId%20value/records/recordKey%20value",
    body: { k: "v" },
  },
  {
    action: "listActors",
    settings: { limit: "7", offset: "7" },
    method: "GET",
    url: "https://api.apify.com/v2/acts?limit=7&offset=7",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ApifyPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ApifyPlugin", () => {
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
    expect(name).toBe("ApifyPlugin");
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
