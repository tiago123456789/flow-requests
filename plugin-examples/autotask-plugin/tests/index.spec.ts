import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AutotaskPlugin from "../src/index";

const connection: Record<string, string> = {
  zoneUrl: "https://service.test",
  username: "username value",
  secret: "secret value",
  integrationCode: "integrationCode value",
};
const expectedHeaders: Record<string, string> = {
  UserName: "username value",
  Secret: "secret value",
  ApiIntegrationcode: "integrationCode value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "secret";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test/V1.0";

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
      entity: "entity value",
      filter: "{\"k\":\"v\"}",
      maxRecords: "7",
      includeFields: "a, b",
    },
    method: "POST",
    url: "https://service.test/V1.0/entity%20value/query",
    body: {
      filter: { k: "v" },
      MaxRecords: 7,
      IncludeFields: ["a", "b"],
    },
  },
  {
    action: "count",
    settings: { entity: "entity value", filter: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/V1.0/entity%20value/query/count",
    body: {
      filter: { k: "v" },
    },
  },
  {
    action: "get",
    settings: { entity: "entity value", recordId: "recordId value" },
    method: "GET",
    url: "https://service.test/V1.0/entity%20value/recordId%20value",
  },
  {
    action: "create",
    settings: { entity: "entity value", record: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/V1.0/entity%20value",
    body: { k: "v" },
  },
  {
    action: "update",
    settings: { entity: "entity value", record: "{\"k\":\"v\"}" },
    method: "PATCH",
    url: "https://service.test/V1.0/entity%20value",
    body: { k: "v" },
  },
  {
    action: "delete",
    settings: { entity: "entity value", recordId: "recordId value" },
    method: "DELETE",
    url: "https://service.test/V1.0/entity%20value/recordId%20value",
  },
  {
    action: "createChild",
    settings: {
      entity: "entity value",
      parentId: "parentId value",
      childName: "childName value",
      record: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://service.test/V1.0/entity%20value/parentId%20value/childName%20value",
    body: { k: "v" },
  },
  {
    action: "createTicket",
    settings: {
      companyId: "7",
      ticketTitle: "ticketTitle value",
      ticketDescription: "ticketDescription value",
      ticketStatus: "7",
      priority: "7",
      queueId: "7",
      dueDateTime: "dueDateTime value",
    },
    method: "POST",
    url: "https://service.test/V1.0/Tickets",
    body: {
      companyID: 7,
      title: "ticketTitle value",
      description: "ticketDescription value",
      status: 7,
      priority: 7,
      queueID: 7,
      dueDateTime: "dueDateTime value",
    },
  },
  {
    action: "getFields",
    settings: { entity: "entity value" },
    method: "GET",
    url: "https://service.test/V1.0/entity%20value/entityInformation/fields",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new AutotaskPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("AutotaskPlugin", () => {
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
    expect(name).toBe("AutotaskPlugin");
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
