import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import Bitrix24Plugin from "../src/index";

const connection: Record<string, string> = {
  webhookUrl: "https://service.test",
};
const expectedHeaders: Record<string, string> = {};
const tokenResponse: unknown = null;
const failureResponse: unknown = {
  message: "rejected",
  error: "rejected",
};
const secretSetting: string = "webhookUrl";
const hasCustomRequest: boolean = false;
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
    action: "create",
    settings: { entity: "deal", recordFields: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/crm.deal.add.json",
    body: {
      fields: { k: "v" },
    },
  },
  {
    action: "get",
    settings: { entity: "deal", recordId: "recordId value" },
    method: "POST",
    url: "https://service.test/crm.deal.get.json",
    body: { id: "recordId value" },
  },
  {
    action: "list",
    settings: {
      entity: "deal",
      filter: "{\"k\":\"v\"}",
      select: "a, b",
      order: "{\"k\":\"v\"}",
      start: "7",
    },
    method: "POST",
    url: "https://service.test/crm.deal.list.json",
    body: {
      filter: { k: "v" },
      select: ["a", "b"],
      order: { k: "v" },
      start: 7,
    },
  },
  {
    action: "update",
    settings: { entity: "deal", recordId: "recordId value", recordFields: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/crm.deal.update.json",
    body: {
      id: "recordId value",
      fields: { k: "v" },
    },
  },
  {
    action: "delete",
    settings: { entity: "deal", recordId: "recordId value" },
    method: "POST",
    url: "https://service.test/crm.deal.delete.json",
    body: { id: "recordId value" },
  },
  {
    action: "listFields",
    settings: { entity: "deal" },
    method: "POST",
    url: "https://service.test/crm.deal.fields.json",
  },
  {
    action: "createTask",
    settings: {
      taskTitle: "taskTitle value",
      taskDescription: "taskDescription value",
      responsibleId: "responsibleId value",
      deadline: "deadline value",
    },
    method: "POST",
    url: "https://service.test/tasks.task.add.json",
    body: {
      fields: {
        TITLE: "taskTitle value",
        DESCRIPTION: "taskDescription value",
        RESPONSIBLE_ID: "responsibleId value",
        DEADLINE: "deadline value",
      },
    },
  },
  {
    action: "callMethod",
    settings: { method: "method value", params: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/method%20value.json",
    body: { k: "v" },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new Bitrix24Plugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("Bitrix24Plugin", () => {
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
    expect(name).toBe("Bitrix24Plugin");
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
