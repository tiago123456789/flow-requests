import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import EvolutionGoPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  apikey: "apiKey value",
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
    settings: { number: "number value", message: "message value", delay: "7" },
    method: "POST",
    url: "https://service.test/send/text",
    body: { number: "number value", text: "message value", delay: 7 },
  },
  {
    action: "sendMedia",
    settings: {
      number: "number value",
      mediaType: "image",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
      fileName: "fileName value",
      delay: "7",
    },
    method: "POST",
    url: "https://service.test/send/media",
    body: {
      number: "number value",
      type: "image",
      url: "mediaUrl value",
      caption: "caption value",
      filename: "fileName value",
      delay: 7,
    },
  },
  {
    action: "sendLink",
    settings: { number: "number value", message: "message value", delay: "7" },
    method: "POST",
    url: "https://service.test/send/link",
    body: { number: "number value", text: "message value", delay: 7 },
  },
  {
    action: "sendLocation",
    settings: {
      number: "number value",
      latitude: "7",
      longitude: "7",
      address: "address value",
      delay: "7",
    },
    method: "POST",
    url: "https://service.test/send/location",
    body: {
      number: "number value",
      latitude: 7,
      longitude: 7,
      address: "address value",
      delay: 7,
    },
  },
  {
    action: "sendContact",
    settings: {
      number: "number value",
      contactName: "contactName value",
      contactPhone: "contactPhone value",
      delay: "7",
    },
    method: "POST",
    url: "https://service.test/send/contact",
    body: {
      number: "number value",
      vcard: { fullName: "contactName value", phone: "contactPhone value" },
      delay: 7,
    },
  },
  {
    action: "sendPoll",
    settings: {
      number: "number value",
      question: "question value",
      pollOptions: "a, b",
      maxAnswer: "7",
      delay: "7",
    },
    method: "POST",
    url: "https://service.test/send/poll",
    body: {
      number: "number value",
      question: "question value",
      options: ["a", "b"],
      maxAnswer: 7,
      delay: 7,
    },
  },
  {
    action: "reactToMessage",
    settings: { number: "number value", messageId: "messageId value", emoji: "emoji value" },
    method: "POST",
    url: "https://service.test/message/react",
    body: { number: "number value", id: "messageId value", reaction: "emoji value" },
  },
  {
    action: "markRead",
    settings: { number: "number value", messageIds: "a, b" },
    method: "POST",
    url: "https://service.test/message/markread",
    body: { number: "number value", id: ["a", "b"] },
  },
  {
    action: "editMessage",
    settings: { chat: "chat value", messageId: "messageId value", message: "message value" },
    method: "POST",
    url: "https://service.test/message/edit",
    body: { chat: "chat value", messageId: "messageId value", message: "message value" },
  },
  {
    action: "deleteMessage",
    settings: { chat: "chat value", messageId: "messageId value" },
    method: "POST",
    url: "https://service.test/message/delete",
    body: { chat: "chat value", messageId: "messageId value" },
  },
  {
    action: "sendPresence",
    settings: { number: "number value", presenceState: "composing" },
    method: "POST",
    url: "https://service.test/message/presence",
    body: { number: "number value", state: "composing" },
  },
  {
    action: "checkNumbers",
    settings: { numbers: "a, b" },
    method: "POST",
    url: "https://service.test/user/check",
    body: { number: ["a", "b"] },
  },
  {
    action: "getUserInfo",
    settings: { numbers: "a, b" },
    method: "POST",
    url: "https://service.test/user/info",
    body: { number: ["a", "b"] },
  },
  {
    action: "listGroups",
    settings: {},
    method: "GET",
    url: "https://service.test/group/list",
  },
  {
    action: "createGroup",
    settings: { groupName: "groupName value", participants: "a, b" },
    method: "POST",
    url: "https://service.test/group/create",
    body: { groupName: "groupName value", participants: ["a", "b"] },
  },
  {
    action: "updateParticipants",
    settings: { groupJid: "groupJid value", participants: "a, b", participantAction: "add" },
    method: "POST",
    url: "https://service.test/group/participant",
    body: { groupJid: "groupJid value", participants: ["a", "b"], action: "add" },
  },
  {
    action: "listInstances",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/all",
  },
  {
    action: "createInstance",
    settings: { newInstanceName: "newInstanceName value", instanceToken: "instanceToken value" },
    method: "POST",
    url: "https://service.test/instance/create",
    body: { name: "newInstanceName value", token: "instanceToken value" },
  },
  {
    action: "deleteInstance",
    settings: { instanceId: "instanceId value" },
    method: "DELETE",
    url: "https://service.test/instance/delete/instanceId%20value",
  },
  {
    action: "connectInstance",
    settings: { events: "a, b", webhookUrl: "webhookUrl value" },
    method: "POST",
    url: "https://service.test/instance/connect",
    body: { subscribe: ["a", "b"], webhookUrl: "webhookUrl value" },
  },
  {
    action: "getQrCode",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/qr",
  },
  {
    action: "getStatus",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/status",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new EvolutionGoPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("EvolutionGoPlugin", () => {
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
    expect(name).toBe("EvolutionGoPlugin");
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
