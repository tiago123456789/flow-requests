import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import GowaPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  username: "username value",
  password: "password value",
  deviceId: "deviceId value",
};
const expectedHeaders: Record<string, string> = {
  "X-Device-Id": "deviceId value",
  Authorization: "Basic dXNlcm5hbWUgdmFsdWU6cGFzc3dvcmQgdmFsdWU=",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "password";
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
    settings: { recipient: "recipient value", message: "message value", replyTo: "replyTo value" },
    method: "POST",
    url: "https://service.test/send/message",
    body: {
      phone: "recipient value",
      message: "message value",
      reply_message_id: "replyTo value",
    },
  },
  {
    action: "sendImage",
    settings: {
      recipient: "recipient value",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
      viewOnce: "true",
    },
    method: "POST",
    url: "https://service.test/send/image",
    body: {
      phone: "recipient value",
      image_url: "mediaUrl value",
      caption: "caption value",
      view_once: true,
    },
  },
  {
    action: "sendVideo",
    settings: {
      recipient: "recipient value",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
      viewOnce: "true",
    },
    method: "POST",
    url: "https://service.test/send/video",
    body: {
      phone: "recipient value",
      video_url: "mediaUrl value",
      caption: "caption value",
      view_once: true,
    },
  },
  {
    action: "sendAudio",
    settings: { recipient: "recipient value", mediaUrl: "mediaUrl value" },
    method: "POST",
    url: "https://service.test/send/audio",
    body: { phone: "recipient value", audio_url: "mediaUrl value" },
  },
  {
    action: "sendFile",
    settings: {
      recipient: "recipient value",
      file: "data:text/plain;base64,aGk=",
      caption: "caption value",
    },
    method: "POST",
    url: "https://service.test/send/file",
    body: { phone: "recipient value", file: "<file>", caption: "caption value" },
    bodyType: "multipart",
  },
  {
    action: "sendLink",
    settings: { recipient: "recipient value", link: "link value", caption: "caption value" },
    method: "POST",
    url: "https://service.test/send/link",
    body: { phone: "recipient value", link: "link value", caption: "caption value" },
  },
  {
    action: "sendContact",
    settings: {
      recipient: "recipient value",
      contactName: "contactName value",
      contactPhone: "contactPhone value",
    },
    method: "POST",
    url: "https://service.test/send/contact",
    body: {
      phone: "recipient value",
      contact_name: "contactName value",
      contact_phone: "contactPhone value",
    },
  },
  {
    action: "sendLocation",
    settings: { recipient: "recipient value", latitude: "7", longitude: "7" },
    method: "POST",
    url: "https://service.test/send/location",
    body: { phone: "recipient value", latitude: 7, longitude: 7 },
  },
  {
    action: "sendPoll",
    settings: {
      recipient: "recipient value",
      question: "question value",
      pollOptions: "a, b",
      maxAnswer: "7",
    },
    method: "POST",
    url: "https://service.test/send/poll",
    body: {
      phone: "recipient value",
      question: "question value",
      options: ["a", "b"],
      max_answer: 7,
    },
  },
  {
    action: "reactToMessage",
    settings: { messageId: "messageId value", recipient: "recipient value", emoji: "emoji value" },
    method: "POST",
    url: "https://service.test/message/messageId%20value/reaction",
    body: { phone: "recipient value", emoji: "emoji value" },
  },
  {
    action: "markRead",
    settings: { messageId: "messageId value", recipient: "recipient value" },
    method: "POST",
    url: "https://service.test/message/messageId%20value/read",
    body: { phone: "recipient value" },
  },
  {
    action: "revokeMessage",
    settings: { messageId: "messageId value", recipient: "recipient value" },
    method: "POST",
    url: "https://service.test/message/messageId%20value/revoke",
    body: { phone: "recipient value" },
  },
  {
    action: "checkNumber",
    settings: { recipient: "recipient value" },
    method: "GET",
    url: "https://service.test/user/check?phone=recipient+value",
  },
  {
    action: "getUserInfo",
    settings: { recipient: "recipient value" },
    method: "GET",
    url: "https://service.test/user/info?phone=recipient+value",
  },
  {
    action: "listGroups",
    settings: {},
    method: "GET",
    url: "https://service.test/user/my/groups",
  },
  {
    action: "createGroup",
    settings: { groupTitle: "groupTitle value", participants: "a, b" },
    method: "POST",
    url: "https://service.test/group",
    body: { title: "groupTitle value", participants: ["a", "b"] },
  },
  {
    action: "addParticipants",
    settings: { groupJid: "groupJid value", participants: "a, b" },
    method: "POST",
    url: "https://service.test/group/participants",
    body: { group_id: "groupJid value", participants: ["a", "b"] },
  },
  {
    action: "listChats",
    settings: { limit: "7", offset: "7" },
    method: "GET",
    url: "https://service.test/chats?limit=7&offset=7",
  },
  {
    action: "listMessages",
    settings: { chatJid: "chatJid value", limit: "7", offset: "7" },
    method: "GET",
    url: "https://service.test/chat/chatJid%20value/messages?limit=7&offset=7",
  },
  {
    action: "listDevices",
    settings: {},
    method: "GET",
    url: "https://service.test/devices",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new GowaPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("GowaPlugin", () => {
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
    expect(name).toBe("GowaPlugin");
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
