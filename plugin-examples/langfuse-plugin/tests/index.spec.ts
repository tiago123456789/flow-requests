import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import LangfusePlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  publicKey: "publicKey value",
  secretKey: "secretKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Basic cHVibGljS2V5IHZhbHVlOnNlY3JldEtleSB2YWx1ZQ==",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "secretKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test/api/public";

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
    action: "getPrompt",
    settings: {
      promptName: "promptName value",
      promptVersion: "7",
      promptLabel: "promptLabel value",
    },
    method: "GET",
    url: "https://service.test/api/public/v2/prompts/promptName%20value?version=7&label=promptLabel+value",
  },
  {
    action: "listPrompts",
    settings: { page: "7", limit: "7" },
    method: "GET",
    url: "https://service.test/api/public/v2/prompts?page=7&limit=7",
  },
  {
    action: "createPrompt",
    settings: { promptName: "promptName value", promptText: "promptText value", labels: "a, b" },
    method: "POST",
    url: "https://service.test/api/public/v2/prompts",
    body: {
      type: "text",
      name: "promptName value",
      prompt: "promptText value",
      labels: ["a", "b"],
    },
  },
  {
    action: "listObservations",
    settings: { traceId: "traceId value", limit: "7", cursor: "cursor value" },
    method: "GET",
    url: "https://service.test/api/public/v2/observations?traceId=traceId+value&limit=7&cursor=cursor+value",
  },
  {
    action: "createScore",
    settings: {
      traceId: "traceId value",
      scoreName: "scoreName value",
      scoreValue: "7",
      comment: "comment value",
    },
    method: "POST",
    url: "https://service.test/api/public/scores",
    body: {
      traceId: "traceId value",
      name: "scoreName value",
      value: 7,
      comment: "comment value",
    },
  },
  {
    action: "listDatasets",
    settings: { page: "7", limit: "7" },
    method: "GET",
    url: "https://service.test/api/public/v2/datasets?page=7&limit=7",
  },
  {
    action: "createDatasetItem",
    settings: {
      datasetName: "datasetName value",
      itemInput: "{\"k\":\"v\"}",
      expectedOutput: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://service.test/api/public/dataset-items",
    body: {
      datasetName: "datasetName value",
      input: { k: "v" },
      expectedOutput: { k: "v" },
    },
  },
  {
    action: "listProjects",
    settings: {},
    method: "GET",
    url: "https://service.test/api/public/projects",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new LangfusePlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("LangfusePlugin", () => {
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
    expect(name).toBe("LangfusePlugin");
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
