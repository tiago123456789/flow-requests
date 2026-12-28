import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import WahaPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  apiKey: "apiKey value",
  session: "session value",
};
const expectedHeaders: Record<string, string> = {
  "X-Api-Key": "apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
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
    action: "sendText",
    settings: { chatId: "chatId value", message: "message value", replyTo: "replyTo value" },
    method: "POST",
    url: "https://service.test/api/sendText",
    body: {
      session: "session value",
      chatId: "chatId value",
      text: "message value",
      reply_to: "replyTo value",
    },
  },
  {
    action: "sendImage",
    settings: {
      chatId: "chatId value",
      mediaUrl: "mediaUrl value",
      mimeType: "mimeType value",
      fileName: "fileName value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://service.test/api/sendImage",
    body: {
      session: "session value",
      chatId: "chatId value",
      file: { url: "mediaUrl value", mimetype: "mimeType value", filename: "fileName value" },
      caption: "caption value",
    },
  },
  {
    action: "sendFile",
    settings: {
      chatId: "chatId value",
      mediaUrl: "mediaUrl value",
      mimeType: "mimeType value",
      fileName: "fileName value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://service.test/api/sendFile",
    body: {
      session: "session value",
      chatId: "chatId value",
      file: { url: "mediaUrl value", mimetype: "mimeType value", filename: "fileName value" },
      caption: "caption value",
    },
  },
  {
    action: "sendVoice",
    settings: { chatId: "chatId value", mediaUrl: "mediaUrl value", mimeType: "mimeType value" },
    method: "POST",
    url: "https://service.test/api/sendVoice",
    body: {
      session: "session value",
      chatId: "chatId value",
      file: { url: "mediaUrl value", mimetype: "mimeType value" },
    },
  },
  {
    action: "sendVideo",
    settings: {
      chatId: "chatId value",
      mediaUrl: "mediaUrl value",
      mimeType: "mimeType value",
      caption: "caption value",
    },
    method: "POST",
    url: "https://service.test/api/sendVideo",
    body: {
      session: "session value",
      chatId: "chatId value",
      file: { url: "mediaUrl value", mimetype: "mimeType value" },
      caption: "caption value",
    },
  },
  {
    action: "sendLocation",
    settings: { chatId: "chatId value", latitude: "7", longitude: "7", title: "title value" },
    method: "POST",
    url: "https://service.test/api/sendLocation",
    body: {
      session: "session value",
      chatId: "chatId value",
      latitude: 7,
      longitude: 7,
      title: "title value",
    },
  },
  {
    action: "sendPoll",
    settings: {
      chatId: "chatId value",
      question: "question value",
      pollOptions: "a, b",
      multipleAnswers: "true",
    },
    method: "POST",
    url: "https://service.test/api/sendPoll",
    body: {
      session: "session value",
      chatId: "chatId value",
      poll: { name: "question value", options: ["a", "b"], multipleAnswers: true },
    },
  },
  {
    action: "sendContacts",
    settings: { chatId: "chatId value", contacts: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/api/sendContactVcard",
    body: {
      session: "session value",
      chatId: "chatId value",
      contacts: { k: "v" },
    },
  },
  {
    action: "reactToMessage",
    settings: { messageId: "messageId value", emoji: "emoji value" },
    method: "PUT",
    url: "https://service.test/api/reaction",
    body: { session: "session value", messageId: "messageId value", reaction: "emoji value" },
  },
  {
    action: "markSeen",
    settings: { chatId: "chatId value", messageId: "messageId value" },
    method: "POST",
    url: "https://service.test/api/sendSeen",
    body: { session: "session value", chatId: "chatId value", messageId: "messageId value" },
  },
  {
    action: "startTyping",
    settings: { chatId: "chatId value" },
    method: "POST",
    url: "https://service.test/api/startTyping",
    body: { session: "session value", chatId: "chatId value" },
  },
  {
    action: "checkNumber",
    settings: { phone: "phone value" },
    method: "GET",
    url: "https://service.test/api/contacts/check-exists?session=session+value&phone=phone+value",
  },
  {
    action: "listChats",
    settings: { limit: "7", offset: "7" },
    method: "GET",
    url: "https://service.test/api/session%20value/chats?limit=7&offset=7",
  },
  {
    action: "listMessages",
    settings: { chatId: "chatId value", limit: "7" },
    method: "GET",
    url: "https://service.test/api/session%20value/chats/chatId%20value/messages?limit=7",
  },
  {
    action: "listGroups",
    settings: {},
    method: "GET",
    url: "https://service.test/api/session%20value/groups",
  },
  {
    action: "createGroup",
    settings: { groupName: "groupName value", participants: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/api/session%20value/groups",
    body: {
      name: "groupName value",
      participants: { k: "v" },
    },
  },
  {
    action: "addParticipants",
    settings: { groupId: "groupId value", participants: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/api/session%20value/groups/groupId%20value/participants/add",
    body: {
      participants: { k: "v" },
    },
  },
  {
    action: "listSessions",
    settings: {},
    method: "GET",
    url: "https://service.test/api/sessions",
  },
  {
    action: "getSession",
    settings: {},
    method: "GET",
    url: "https://service.test/api/sessions/session%20value",
  },
  {
    action: "startSession",
    settings: {},
    method: "POST",
    url: "https://service.test/api/sessions/session%20value/start",
  },
  {
    action: "stopSession",
    settings: {},
    method: "POST",
    url: "https://service.test/api/sessions/session%20value/stop",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new WahaPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("WahaPlugin", () => {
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
    expect(name).toBe("WahaPlugin");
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
