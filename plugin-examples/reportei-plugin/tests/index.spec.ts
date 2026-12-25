import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ReporteiPlugin from "../src/index";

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
const baseUrl = "https://app.reportei.com/api/v1";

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
    action: "createReport",
    settings: {
      clientId: "clientId value",
      integrationIds: "{\"k\":\"v\"}",
      analysisStart: "analysisStart value",
      analysisEnd: "analysisEnd value",
      comparisonStart: "comparisonStart value",
      comparisonEnd: "comparisonEnd value",
      reportTitle: "reportTitle value",
      subtitle: "subtitle value",
      reportTemplateId: "reportTemplateId value",
    },
    method: "POST",
    url: "https://app.reportei.com/api/v1/create_report",
    body: {
      client_id: "clientId value",
      selected_sources: { k: "v" },
      analysis_start: "analysisStart value",
      analysis_end: "analysisEnd value",
      comparison_start: "comparisonStart value",
      comparison_end: "comparisonEnd value",
      title: "reportTitle value",
      subtitle: "subtitle value",
      template_id: "reportTemplateId value",
    },
  },
  {
    action: "createDashboard",
    settings: {
      clientId: "clientId value",
      integrationIds: "{\"k\":\"v\"}",
      analysisStart: "analysisStart value",
      analysisEnd: "analysisEnd value",
      comparisonStart: "comparisonStart value",
      comparisonEnd: "comparisonEnd value",
      reportTitle: "reportTitle value",
      subtitle: "subtitle value",
      reportTemplateId: "reportTemplateId value",
    },
    method: "POST",
    url: "https://app.reportei.com/api/v1/create_dashboard",
    body: {
      client_id: "clientId value",
      selected_sources: { k: "v" },
      analysis_start: "analysisStart value",
      analysis_end: "analysisEnd value",
      comparison_start: "comparisonStart value",
      comparison_end: "comparisonEnd value",
      title: "reportTitle value",
      subtitle: "subtitle value",
      template_id: "reportTemplateId value",
    },
  },
  {
    action: "addMilestone",
    settings: {
      clientId: "clientId value",
      milestoneTitle: "milestoneTitle value",
      content: "content value",
      reportId: "reportId value",
    },
    method: "POST",
    url: "https://app.reportei.com/api/v1/add_to_timeline",
    body: {
      client_id: "clientId value",
      title: "milestoneTitle value",
      content: "content value",
      report_id: "reportId value",
    },
  },
  {
    action: "listClients",
    settings: { limit: "7" },
    method: "GET",
    url: "https://app.reportei.com/api/v1/clients?per_page=7",
  },
  {
    action: "listIntegrations",
    settings: { clientId: "clientId value", limit: "7" },
    method: "GET",
    url: "https://app.reportei.com/api/v1/clients/clientId%20value/integrations?per_page=7",
  },
  {
    action: "listReports",
    settings: { clientId: "clientId value", limit: "7" },
    method: "GET",
    url: "https://app.reportei.com/api/v1/clients/clientId%20value/reports?per_page=7",
  },
  {
    action: "listTemplates",
    settings: {},
    method: "GET",
    url: "https://app.reportei.com/api/v1/templates",
  },
  {
    action: "getMe",
    settings: {},
    method: "GET",
    url: "https://app.reportei.com/api/v1/me",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ReporteiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ReporteiPlugin", () => {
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
    expect(name).toBe("ReporteiPlugin");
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
