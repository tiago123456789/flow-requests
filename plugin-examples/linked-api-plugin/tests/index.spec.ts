import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import LinkedApiPlugin from "../src/index";

const connection: Record<string, string> = {
  linkedApiToken: "linkedApiToken value",
  identificationToken: "identificationToken value",
};
const expectedHeaders: Record<string, string> = {
  "linked-api-token": "linkedApiToken value",
  "identification-token": "identificationToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = {
  message: "rejected",
  success: false,
};
const secretSetting: string = "linkedApiToken";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.linkedapi.io";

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
    action: "openPerson",
    settings: { personUrl: "personUrl value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: { actionType: "st.openPersonPage", basicInfo: true, personUrl: "personUrl value" },
  },
  {
    action: "openCompany",
    settings: { companyUrl: "companyUrl value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: { actionType: "st.openCompanyPage", basicInfo: true, companyUrl: "companyUrl value" },
  },
  {
    action: "openPost",
    settings: { postUrl: "postUrl value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: { actionType: "st.openPost", basicInfo: true, postUrl: "postUrl value" },
  },
  {
    action: "searchPeople",
    settings: { term: "term value", limit: "7", filter: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: {
      actionType: "st.searchPeople",
      term: "term value",
      limit: 7,
      filter: { k: "v" },
    },
  },
  {
    action: "searchCompanies",
    settings: { term: "term value", limit: "7", filter: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: {
      actionType: "st.searchCompanies",
      term: "term value",
      limit: 7,
      filter: { k: "v" },
    },
  },
  {
    action: "sendMessage",
    settings: { personUrl: "personUrl value", messageText: "messageText value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: {
      actionType: "st.sendMessage",
      personUrl: "personUrl value",
      text: "messageText value",
    },
  },
  {
    action: "sendConnectionRequest",
    settings: { personUrl: "personUrl value", note: "note value", email: "email value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: {
      actionType: "st.sendConnectionRequest",
      personUrl: "personUrl value",
      note: "note value",
      email: "email value",
    },
  },
  {
    action: "checkConnection",
    settings: { personUrl: "personUrl value" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: { actionType: "st.checkConnectionStatus", personUrl: "personUrl value" },
  },
  {
    action: "runWorkflow",
    settings: { workflow: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://api.linkedapi.io/workflows",
    body: { k: "v" },
  },
  {
    action: "getWorkflow",
    settings: { workflowId: "workflowId value" },
    method: "GET",
    url: "https://api.linkedapi.io/workflows/workflowId%20value",
  },
  {
    action: "cancelWorkflow",
    settings: { workflowId: "workflowId value" },
    method: "DELETE",
    url: "https://api.linkedapi.io/workflows/workflowId%20value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new LinkedApiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("LinkedApiPlugin", () => {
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
    expect(name).toBe("LinkedApiPlugin");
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
