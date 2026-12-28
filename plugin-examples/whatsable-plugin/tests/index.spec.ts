import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import WhatsAblePlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = {
  message: "rejected",
  success: false,
};
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.insightssystem.com/api:gncnl2D6";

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
    action: "sendNotifier",
    settings: {
      phone: "phone value",
      message: "message value",
      attachmentUrl: "attachmentUrl value",
      fileName: "fileName value",
    },
    method: "POST",
    url: "https://api.insightssystem.com/api:gncnl2D6/n8n/send-message",
    body: {
      phone: "phone value",
      text: "message value",
      attachment: "attachmentUrl value",
      filename: "fileName value",
    },
  },
  {
    action: "sendWhatsable",
    settings: {
      phone: "phone value",
      message: "message value",
      attachmentUrl: "attachmentUrl value",
      fileName: "fileName value",
    },
    method: "POST",
    url: "https://api.insightssystem.com/api:gncnl2D6/whatsable-send-message",
    body: {
      to: "phone value",
      text: "message value",
      attachment: "attachmentUrl value",
      filename: "fileName value",
    },
  },
  {
    action: "sendTemplate",
    settings: {
      phone: "phone value",
      templateId: "templateId value",
      templateVariables: "{\"k\":\"v\"}",
      note: "note value",
      labels: "a, b",
    },
    method: "POST",
    url: "https://api.insightssystem.com/api:ErOQ8pSj/n8n/messages/send",
    body: {
      phone_number: "phone value",
      templateId: "templateId value",
      variables: { k: "v" },
      note: "note value",
      labels: ["a", "b"],
    },
  },
  {
    action: "listTemplates",
    settings: {},
    method: "GET",
    url: "https://api.insightssystem.com/api:ErOQ8pSj/n8n-templates",
  },
  {
    action: "updateContact",
    settings: { phone: "phone value", note: "note value", labels: "a, b" },
    method: "PUT",
    url: "https://api.insightssystem.com/api:ErOQ8pSj/n8n/recipient/details/update",
    body: { phone_number: "phone value", note: "note value", labels: ["a", "b"] },
  },
  {
    action: "sendToGroup",
    settings: {
      groupId: "groupId value",
      message: "message value",
      groupSession: "groupSession value",
    },
    method: "POST",
    url: "https://dashboard.whatsable.app/api/whatsapp/messages/v2.0.0/group-send",
    body: { groupId: "groupId value", message: "message value", session: "groupSession value" },
  },
  {
    action: "listGroups",
    settings: {},
    method: "GET",
    url: "https://dashboard.whatsable.app/api/groups/automation/groups",
  },
  {
    action: "checkApiKey",
    settings: {},
    method: "GET",
    url: "https://api.insightssystem.com/api:gncnl2D6/check-api-key-across-projects",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new WhatsAblePlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("WhatsAblePlugin", () => {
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
    expect(name).toBe("WhatsAblePlugin");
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
