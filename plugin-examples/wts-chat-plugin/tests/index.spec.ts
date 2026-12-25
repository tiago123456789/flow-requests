import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import WtsChatPlugin from "../src/index";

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
const baseUrl = "https://api.wts.chat";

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
    action: "sendText",
    settings: { from: "from value", to: "to value", message: "message value" },
    method: "POST",
    url: "https://api.wts.chat/chat/v1/message/send",
    body: {
      from: "from value",
      to: "to value",
      body: { text: "message value" },
    },
  },
  {
    action: "sendFile",
    settings: {
      from: "from value",
      to: "to value",
      fileUrl: "fileUrl value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://api.wts.chat/chat/v1/message/send",
    body: {
      from: "from value",
      to: "to value",
      body: { fileUrl: "fileUrl value", text: "caption value" },
    },
  },
  {
    action: "sendTemplate",
    settings: {
      from: "from value",
      to: "to value",
      templateId: "templateId value",
      parameters: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.wts.chat/chat/v1/message/send",
    body: {
      from: "from value",
      to: "to value",
      body: {
        templateId: "templateId value",
        parameters: { k: "v" },
      },
    },
  },
  {
    action: "getMessageStatus",
    settings: { messageId: "messageId value" },
    method: "GET",
    url: "https://api.wts.chat/chat/v1/message/messageId%20value/status",
  },
  {
    action: "listMessages",
    settings: { sessionId: "sessionId value" },
    method: "GET",
    url: "https://api.wts.chat/chat/v1/message?SessionId=sessionId+value",
  },
  {
    action: "getSession",
    settings: { sessionId: "sessionId value" },
    method: "GET",
    url: "https://api.wts.chat/chat/v1/session/sessionId%20value",
  },
  {
    action: "setSessionStatus",
    settings: { sessionId: "sessionId value", sessionStatus: "sessionStatus value" },
    method: "PUT",
    url: "https://api.wts.chat/chat/v1/session/sessionId%20value/status",
    body: { newStatus: "sessionStatus value" },
  },
  {
    action: "transferSession",
    settings: {
      sessionId: "sessionId value",
      transferType: "DEPARTMENT",
      departmentId: "departmentId value",
      userId: "userId value",
    },
    method: "PUT",
    url: "https://api.wts.chat/chat/v1/session/sessionId%20value/transfer",
    body: {
      type: "DEPARTMENT",
      newDepartmentId: "departmentId value",
      newUserId: "userId value",
    },
  },
  {
    action: "assignSession",
    settings: { sessionId: "sessionId value", userId: "userId value" },
    method: "PUT",
    url: "https://api.wts.chat/chat/v1/session/sessionId%20value/assignee",
    body: { userId: "userId value" },
  },
  {
    action: "completeSession",
    settings: { sessionId: "sessionId value" },
    method: "PUT",
    url: "https://api.wts.chat/chat/v1/session/sessionId%20value/complete",
  },
  {
    action: "startChatbot",
    settings: { botKey: "botKey value", from: "from value", to: "to value" },
    method: "POST",
    url: "https://api.wts.chat/chat/v1/chatbot/send",
    body: { botKey: "botKey value", from: "from value", to: "to value" },
  },
  {
    action: "createContact",
    settings: {
      contactName: "contactName value",
      phoneNumber: "phoneNumber value",
      email: "email value",
    },
    method: "POST",
    url: "https://api.wts.chat/core/v1/contact",
    body: { name: "contactName value", phonenumber: "phoneNumber value", email: "email value" },
  },
  {
    action: "updateContact",
    settings: {
      contactId: "contactId value",
      contactName: "contactName value",
      phoneNumber: "phoneNumber value",
      email: "email value",
    },
    method: "PUT",
    url: "https://api.wts.chat/core/v1/contact/contactId%20value",
    body: { name: "contactName value", phonenumber: "phoneNumber value", email: "email value" },
  },
  {
    action: "findContact",
    settings: { phoneNumber: "phoneNumber value" },
    method: "GET",
    url: "https://api.wts.chat/core/v1/contact/phonenumber/phoneNumber%20value",
  },
  {
    action: "listContacts",
    settings: { page: "7", perPage: "7", orderBy: "orderBy value", orderDirection: "ASCENDING" },
    method: "GET",
    url: "https://api.wts.chat/core/v1/contact?page=7&pageSize=7&orderBy=orderBy+value&orderDirection=ASCENDING",
  },
  {
    action: "createCard",
    settings: {
      stepId: "stepId value",
      title: "title value",
      description: "description value",
      responsibleUserId: "responsibleUserId value",
      contactIds: "a, b",
    },
    method: "POST",
    url: "https://api.wts.chat/crm/v1/panel/card",
    body: {
      stepId: "stepId value",
      title: "title value",
      description: "description value",
      responsibleUserId: "responsibleUserId value",
      contactIds: ["a", "b"],
    },
  },
  {
    action: "updateCard",
    settings: {
      cardId: "cardId value",
      stepId: "stepId value",
      title: "title value",
      description: "description value",
      responsibleUserId: "responsibleUserId value",
    },
    method: "PUT",
    url: "https://api.wts.chat/crm/v1/panel/card/cardId%20value",
    body: {
      stepId: "stepId value",
      title: "title value",
      description: "description value",
      responsibleUserId: "responsibleUserId value",
    },
  },
  {
    action: "addCardNote",
    settings: { cardId: "cardId value", note: "note value" },
    method: "POST",
    url: "https://api.wts.chat/crm/v1/panel/card/cardId%20value/note",
    body: { text: "note value" },
  },
  {
    action: "getPanel",
    settings: { panelId: "panelId value" },
    method: "GET",
    url: "https://api.wts.chat/crm/v1/panel/panelId%20value",
  },
  {
    action: "listTemplates",
    settings: { channelId: "channelId value" },
    method: "GET",
    url: "https://api.wts.chat/chat/v1/template?ChannelId=channelId+value",
  },
  {
    action: "listChannels",
    settings: {},
    method: "GET",
    url: "https://api.wts.chat/chat/v1/channel",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new WtsChatPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("WtsChatPlugin", () => {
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
    expect(name).toBe("WtsChatPlugin");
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
