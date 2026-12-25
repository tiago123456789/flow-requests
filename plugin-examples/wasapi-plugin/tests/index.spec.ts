import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import WasapiPlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api-ws.wasapi.io/api/v1";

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
    action: "sendMessage",
    settings: { fromId: "fromId value", waId: "waId value", message: "message value" },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages",
    body: { from_id: "fromId value", wa_id: "waId value", message: "message value" },
  },
  {
    action: "sendImage",
    settings: {
      fromId: "fromId value",
      waId: "waId value",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages/attachment",
    body: {
      file: "image",
      from_id: "fromId value",
      wa_id: "waId value",
      image: "mediaUrl value",
      caption: "caption value",
    },
  },
  {
    action: "sendVideo",
    settings: {
      fromId: "fromId value",
      waId: "waId value",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages/attachment",
    body: {
      file: "video",
      from_id: "fromId value",
      wa_id: "waId value",
      video: "mediaUrl value",
      caption: "caption value",
    },
  },
  {
    action: "sendDocument",
    settings: {
      fromId: "fromId value",
      waId: "waId value",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages/attachment",
    body: {
      file: "document",
      from_id: "fromId value",
      wa_id: "waId value",
      document: "mediaUrl value",
      caption: "caption value",
    },
  },
  {
    action: "sendTemplate",
    settings: {
      templateVars: "{\"k\":\"v\"}",
      recipients: "recipients value",
      templateId: "templateId value",
      fromId: "fromId value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages/send-template",
    body: {
      k: "v",
      recipients: "recipients value",
      template_id: "templateId value",
      from_id: "fromId value",
    },
  },
  {
    action: "assignConversation",
    settings: {
      fromId: "fromId value",
      waId: "waId value",
      conversationState: "open",
      message: "message value",
      agentId: "agentId value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-messages/change-status",
    body: {
      from_id: "fromId value",
      wa_id: "waId value",
      status: "open",
      message: "message value",
      agent_id: "agentId value",
    },
  },
  {
    action: "listContacts",
    settings: { search: "search value", page: "7" },
    method: "GET",
    url: "https://api-ws.wasapi.io/api/v1/contacts?search=search+value&page=7",
  },
  {
    action: "createContact",
    settings: {
      firstName: "firstName value",
      lastName: "lastName value",
      email: "email value",
      phone: "phone value",
      countryCode: "countryCode value",
    },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/contacts",
    body: {
      first_name: "firstName value",
      last_name: "lastName value",
      email: "email value",
      phone: "phone value",
      country_code: "countryCode value",
    },
  },
  {
    action: "updateContact",
    settings: {
      waId: "waId value",
      firstName: "firstName value",
      lastName: "lastName value",
      email: "email value",
    },
    method: "PUT",
    url: "https://api-ws.wasapi.io/api/v1/contacts/waId%20value",
    body: { first_name: "firstName value", last_name: "lastName value", email: "email value" },
  },
  {
    action: "deleteContact",
    settings: { waId: "waId value" },
    method: "DELETE",
    url: "https://api-ws.wasapi.io/api/v1/contacts/waId%20value",
  },
  {
    action: "toggleBot",
    settings: { waId: "waId value", botAction: "enable", fromId: "fromId value" },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/contacts/waId%20value/toggle-bot",
    body: { action: "enable", from_id: "fromId value" },
  },
  {
    action: "listNumbers",
    settings: {},
    method: "GET",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-numbers",
  },
  {
    action: "listTemplates",
    settings: {},
    method: "GET",
    url: "https://api-ws.wasapi.io/api/v1/whatsapp-templates",
  },
  {
    action: "listCampaigns",
    settings: {},
    method: "GET",
    url: "https://api-ws.wasapi.io/api/v1/campaigns",
  },
  {
    action: "listFunnels",
    settings: {},
    method: "GET",
    url: "https://api-ws.wasapi.io/api/v1/funnels",
  },
  {
    action: "moveFunnelContact",
    settings: { funnelContactId: "7", stageId: "7" },
    method: "POST",
    url: "https://api-ws.wasapi.io/api/v1/funnels/stage/move-contact",
    body: { contact_id: 7, to_stage_id: 7 },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new WasapiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("WasapiPlugin", () => {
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
    expect(name).toBe("WasapiPlugin");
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
