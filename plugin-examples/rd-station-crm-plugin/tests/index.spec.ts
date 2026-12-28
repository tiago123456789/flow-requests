import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import RdStationCrmPlugin from "../src/index";

const connection: Record<string, string> = {
  token: "token value",
};
const expectedHeaders: Record<string, string> = {};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "token";
const hasCustomRequest: boolean = true;
const baseUrl = "https://crm.rdstation.com/api/v1";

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
    action: "createDeal",
    settings: {
      dealName: "dealName value",
      stageId: "stageId value",
      ownerId: "ownerId value",
      rating: "7",
      dealContacts: "{\"k\":\"v\"}",
      organizationId: "organizationId value",
    },
    method: "POST",
    url: "https://crm.rdstation.com/api/v1/deals?token=token+value",
    body: {
      deal: {
        name: "dealName value",
        deal_stage_id: "stageId value",
        user_id: "ownerId value",
        rating: 7,
      },
      contacts: { k: "v" },
      organization: { _id: "organizationId value" },
    },
  },
  {
    action: "updateDeal",
    settings: {
      dealId: "dealId value",
      dealName: "dealName value",
      ownerId: "ownerId value",
      rating: "7",
      isWon: "true",
    },
    method: "PUT",
    url: "https://crm.rdstation.com/api/v1/deals/dealId%20value?token=token+value",
    body: {
      deal: { name: "dealName value", user_id: "ownerId value", rating: 7, win: true },
    },
  },
  {
    action: "moveDeal",
    settings: { dealId: "dealId value", stageId: "stageId value" },
    method: "PUT",
    url: "https://crm.rdstation.com/api/v1/deals/dealId%20value?token=token+value",
    body: { deal_stage_id: "stageId value" },
  },
  {
    action: "getDeal",
    settings: { dealId: "dealId value" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/deals/dealId%20value?token=token+value",
  },
  {
    action: "listDeals",
    settings: {
      dealName: "dealName value",
      pipelineId: "pipelineId value",
      stageId: "stageId value",
      page: "7",
      limit: "7",
    },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/deals?token=token+value&name=dealName+value&deal_pipeline_id=pipelineId+value&deal_stage_id=stageId+value&page=7&limit=7",
  },
  {
    action: "createContact",
    settings: {
      contactName: "contactName value",
      jobTitle: "jobTitle value",
      emails: "{\"k\":\"v\"}",
      phones: "{\"k\":\"v\"}",
      organizationId: "organizationId value",
    },
    method: "POST",
    url: "https://crm.rdstation.com/api/v1/contacts?token=token+value",
    body: {
      contact: {
        name: "contactName value",
        title: "jobTitle value",
        emails: { k: "v" },
        phones: { k: "v" },
        organization_id: "organizationId value",
      },
    },
  },
  {
    action: "updateContact",
    settings: {
      contactId: "contactId value",
      contactName: "contactName value",
      jobTitle: "jobTitle value",
      emails: "{\"k\":\"v\"}",
      phones: "{\"k\":\"v\"}",
    },
    method: "PUT",
    url: "https://crm.rdstation.com/api/v1/contacts/contactId%20value?token=token+value",
    body: {
      contact: {
        name: "contactName value",
        title: "jobTitle value",
        emails: { k: "v" },
        phones: { k: "v" },
      },
    },
  },
  {
    action: "getContact",
    settings: { contactId: "contactId value" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/contacts/contactId%20value?token=token+value",
  },
  {
    action: "listContacts",
    settings: { query: "query value", email: "email value", page: "7", limit: "7" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/contacts?token=token+value&q=query+value&email=email+value&page=7&limit=7",
  },
  {
    action: "createOrganization",
    settings: { organizationName: "organizationName value", ownerId: "ownerId value" },
    method: "POST",
    url: "https://crm.rdstation.com/api/v1/organizations?token=token+value",
    body: {
      organization: { name: "organizationName value", user_id: "ownerId value" },
    },
  },
  {
    action: "listOrganizations",
    settings: { query: "query value", page: "7", limit: "7" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/organizations?token=token+value&q=query+value&page=7&limit=7",
  },
  {
    action: "createTask",
    settings: {
      subject: "subject value",
      dealId: "dealId value",
      taskType: "call",
      date: "date value",
      hour: "hour value",
    },
    method: "POST",
    url: "https://crm.rdstation.com/api/v1/tasks?token=token+value",
    body: {
      task: {
        subject: "subject value",
        deal_id: "dealId value",
        type: "call",
        date: "date value",
        hour: "hour value",
      },
    },
  },
  {
    action: "listTasks",
    settings: { dealId: "dealId value", page: "7", limit: "7" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/tasks?token=token+value&deal_id=dealId+value&page=7&limit=7",
  },
  {
    action: "addNote",
    settings: { dealId: "dealId value", ownerId: "ownerId value", note: "note value" },
    method: "POST",
    url: "https://crm.rdstation.com/api/v1/activities?token=token+value",
    body: {
      activity: {
        type: "note",
        deal_id: "dealId value",
        user_id: "ownerId value",
        text: "note value",
      },
    },
  },
  {
    action: "listPipelines",
    settings: {},
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/deal_pipelines?token=token+value",
  },
  {
    action: "listStages",
    settings: { pipelineId: "pipelineId value" },
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/deal_stages?token=token+value&deal_pipeline_id=pipelineId+value",
  },
  {
    action: "listUsers",
    settings: {},
    method: "GET",
    url: "https://crm.rdstation.com/api/v1/users?token=token+value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new RdStationCrmPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("RdStationCrmPlugin", () => {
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
    expect(name).toBe("RdStationCrmPlugin");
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
