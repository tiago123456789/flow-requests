import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import PowerBiPlugin from "../src/index";

const connection: Record<string, string> = {
  tenantId: "tenantId value",
  clientId: "clientId value",
  clientSecret: "clientSecret value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer access-token",
};
const tokenResponse: unknown = {
  access_token: "access-token",
};
const failureResponse: unknown = null;
const secretSetting: string = "clientSecret";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.powerbi.com/v1.0/myorg";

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
    action: "listWorkspaces",
    settings: {},
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups",
  },
  {
    action: "listDatasets",
    settings: { groupId: "groupId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/datasets",
  },
  {
    action: "refreshDataset",
    settings: { groupId: "groupId value", datasetId: "datasetId value" },
    method: "POST",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/datasets/datasetId%20value/refreshes",
    body: { notifyOption: "NoNotification" },
  },
  {
    action: "getRefreshes",
    settings: { groupId: "groupId value", datasetId: "datasetId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/datasets/datasetId%20value/refreshes",
  },
  {
    action: "executeQuery",
    settings: { groupId: "groupId value", datasetId: "datasetId value", daxQuery: "daxQuery value" },
    method: "POST",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/datasets/datasetId%20value/executeQueries",
    body: {
      serializerSettings: { includeNulls: true },
      queries: [{
  query: "daxQuery value",
}],
    },
  },
  {
    action: "addRows",
    settings: {
      groupId: "groupId value",
      datasetId: "datasetId value",
      tableName: "tableName value",
      rows: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/datasets/datasetId%20value/tables/tableName%20value/rows",
    body: {
      rows: { k: "v" },
    },
  },
  {
    action: "listReports",
    settings: { groupId: "groupId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/reports",
  },
  {
    action: "exportReport",
    settings: { groupId: "groupId value", reportId: "reportId value", exportFormat: "PDF" },
    method: "POST",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/reports/reportId%20value/ExportTo",
    body: { format: "PDF" },
  },
  {
    action: "getExport",
    settings: { groupId: "groupId value", reportId: "reportId value", exportId: "exportId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/reports/reportId%20value/exports/exportId%20value",
  },
  {
    action: "downloadExport",
    settings: { groupId: "groupId value", reportId: "reportId value", exportId: "exportId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/reports/reportId%20value/exports/exportId%20value/file",
  },
  {
    action: "listDashboards",
    settings: { groupId: "groupId value" },
    method: "GET",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/dashboards",
  },
  {
    action: "refreshDataflow",
    settings: { groupId: "groupId value", dataflowId: "dataflowId value" },
    method: "POST",
    url: "https://api.powerbi.com/v1.0/myorg/groups/groupId%20value/dataflows/dataflowId%20value/refreshes",
    body: { notifyOption: "NoNotification" },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new PowerBiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("PowerBiPlugin", () => {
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
    expect(name).toBe("PowerBiPlugin");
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
