import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import KommoPlugin from "../src/index";

const connection: Record<string, string> = {
  subdomain: "test",
  accessToken: "accessToken value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer accessToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "accessToken";
const hasCustomRequest: boolean = true;
const baseUrl = "https://test.kommo.com/api/v4";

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
    action: "createLead",
    settings: {
      leadName: "leadName value",
      price: "7",
      pipelineId: "7",
      statusId: "7",
      responsibleUserId: "7",
      customFields: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://test.kommo.com/api/v4/leads",
    body: [
      {
        name: "leadName value",
        price: 7,
        pipeline_id: 7,
        status_id: 7,
        responsible_user_id: 7,
        custom_fields_values: { k: "v" },
      },
    ],
  },
  {
    action: "createLeadWithContact",
    settings: { leadData: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://test.kommo.com/api/v4/leads/complex",
    body: { k: "v" },
  },
  {
    action: "updateLead",
    settings: {
      leadId: "leadId value",
      leadName: "leadName value",
      price: "7",
      pipelineId: "7",
      statusId: "7",
      responsibleUserId: "7",
      customFields: "{\"k\":\"v\"}",
    },
    method: "PATCH",
    url: "https://test.kommo.com/api/v4/leads/leadId%20value",
    body: {
      name: "leadName value",
      price: 7,
      pipeline_id: 7,
      status_id: 7,
      responsible_user_id: 7,
      custom_fields_values: { k: "v" },
    },
  },
  {
    action: "getLead",
    settings: { leadId: "leadId value", include: "include value" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/leads/leadId%20value?with=include+value",
  },
  {
    action: "listLeads",
    settings: { query: "query value", page: "7", limit: "7", include: "include value" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/leads?query=query+value&page=7&limit=7&with=include+value",
  },
  {
    action: "createContact",
    settings: {
      contactName: "contactName value",
      responsibleUserId: "7",
      customFields: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://test.kommo.com/api/v4/contacts",
    body: [
      {
        name: "contactName value",
        responsible_user_id: 7,
        custom_fields_values: { k: "v" },
      },
    ],
  },
  {
    action: "updateContact",
    settings: {
      contactId: "contactId value",
      contactName: "contactName value",
      customFields: "{\"k\":\"v\"}",
    },
    method: "PATCH",
    url: "https://test.kommo.com/api/v4/contacts/contactId%20value",
    body: {
      name: "contactName value",
      custom_fields_values: { k: "v" },
    },
  },
  {
    action: "getContact",
    settings: { contactId: "contactId value", include: "include value" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/contacts/contactId%20value?with=include+value",
  },
  {
    action: "listContacts",
    settings: { query: "query value", page: "7", limit: "7", include: "include value" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/contacts?query=query+value&page=7&limit=7&with=include+value",
  },
  {
    action: "createCompany",
    settings: { companyName: "companyName value", customFields: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://test.kommo.com/api/v4/companies",
    body: [{
  name: "companyName value",
  custom_fields_values: {
    k: "v",
  },
}],
  },
  {
    action: "listCompanies",
    settings: { query: "query value", page: "7", limit: "7" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/companies?query=query+value&page=7&limit=7",
  },
  {
    action: "createTask",
    settings: {
      taskText: "taskText value",
      dueTimestamp: "7",
      entityNumber: "7",
      entityType: "leads",
      responsibleUserId: "7",
    },
    method: "POST",
    url: "https://test.kommo.com/api/v4/tasks",
    body: [
      {
        text: "taskText value",
        complete_till: 7,
        entity_id: 7,
        entity_type: "leads",
        responsible_user_id: 7,
      },
    ],
  },
  {
    action: "listTasks",
    settings: { page: "7", limit: "7" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/tasks?page=7&limit=7",
  },
  {
    action: "addNote",
    settings: { entityType: "leads", entityId: "entityId value", note: "note value" },
    method: "POST",
    url: "https://test.kommo.com/api/v4/leads/entityId%20value/notes",
    body: [{
  note_type: "common",
  params: {
    text: "note value",
  },
}],
  },
  {
    action: "listPipelines",
    settings: {},
    method: "GET",
    url: "https://test.kommo.com/api/v4/leads/pipelines",
  },
  {
    action: "listUsers",
    settings: {},
    method: "GET",
    url: "https://test.kommo.com/api/v4/users",
  },
  {
    action: "getAccount",
    settings: { include: "include value" },
    method: "GET",
    url: "https://test.kommo.com/api/v4/account?with=include+value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new KommoPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("KommoPlugin", () => {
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
    expect(name).toBe("KommoPlugin");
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
