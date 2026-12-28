import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import EvolutionApiPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  apiKey: "apiKey value",
  instanceName: "instanceName value",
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
    url: "https://service.test/message/sendText/instanceName%20value",
    body: { number: "number value", text: "message value", delay: 7 },
  },
  {
    action: "sendMedia",
    settings: {
      number: "number value",
      mediaType: "image",
      media: "media value",
      mimeType: "mimeType value",
      fileName: "fileName value",
      caption: "caption value",
      delay: "7",
    },
    method: "POST",
    url: "https://service.test/message/sendMedia/instanceName%20value",
    body: {
      number: "number value",
      mediatype: "image",
      media: "media value",
      mimetype: "mimeType value",
      fileName: "fileName value",
      caption: "caption value",
      delay: 7,
    },
  },
  {
    action: "sendAudio",
    settings: { number: "number value", audio: "audio value", delay: "7" },
    method: "POST",
    url: "https://service.test/message/sendWhatsAppAudio/instanceName%20value",
    body: { number: "number value", audio: "audio value", delay: 7 },
  },
  {
    action: "sendLocation",
    settings: {
      number: "number value",
      placeName: "placeName value",
      address: "address value",
      latitude: "7",
      longitude: "7",
    },
    method: "POST",
    url: "https://service.test/message/sendLocation/instanceName%20value",
    body: {
      number: "number value",
      name: "placeName value",
      address: "address value",
      latitude: 7,
      longitude: 7,
    },
  },
  {
    action: "sendContact",
    settings: { number: "number value", contacts: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/message/sendContact/instanceName%20value",
    body: {
      number: "number value",
      contact: { k: "v" },
    },
  },
  {
    action: "sendPoll",
    settings: {
      number: "number value",
      pollTitle: "pollTitle value",
      pollOptions: "a, b",
      selectableCount: "7",
    },
    method: "POST",
    url: "https://service.test/message/sendPoll/instanceName%20value",
    body: {
      number: "number value",
      name: "pollTitle value",
      values: ["a", "b"],
      selectableCount: 7,
    },
  },
  {
    action: "sendReaction",
    settings: {
      chatJid: "chatJid value",
      messageId: "messageId value",
      fromMe: "true",
      emoji: "emoji value",
    },
    method: "POST",
    url: "https://service.test/message/sendReaction/instanceName%20value",
    body: {
      key: { remoteJid: "chatJid value", id: "messageId value", fromMe: true },
      reaction: "emoji value",
    },
  },
  {
    action: "checkNumbers",
    settings: { numbers: "a, b" },
    method: "POST",
    url: "https://service.test/chat/whatsappNumbers/instanceName%20value",
    body: { numbers: ["a", "b"] },
  },
  {
    action: "findMessages",
    settings: { where: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/chat/findMessages/instanceName%20value",
    body: {
      where: { k: "v" },
    },
  },
  {
    action: "findChats",
    settings: {},
    method: "POST",
    url: "https://service.test/chat/findChats/instanceName%20value",
  },
  {
    action: "findContacts",
    settings: { where: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/chat/findContacts/instanceName%20value",
    body: {
      where: { k: "v" },
    },
  },
  {
    action: "listGroups",
    settings: { getParticipants: "true" },
    method: "GET",
    url: "https://service.test/group/fetchAllGroups/instanceName%20value?getParticipants=true",
  },
  {
    action: "createGroup",
    settings: {
      groupSubject: "groupSubject value",
      participants: "a, b",
      description: "description value",
    },
    method: "POST",
    url: "https://service.test/group/create/instanceName%20value",
    body: {
      subject: "groupSubject value",
      participants: ["a", "b"],
      description: "description value",
    },
  },
  {
    action: "updateParticipants",
    settings: { groupJid: "groupJid value", participantAction: "add", participants: "a, b" },
    method: "POST",
    url: "https://service.test/group/updateParticipant/instanceName%20value?groupJid=groupJid+value",
    body: { action: "add", participants: ["a", "b"] },
  },
  {
    action: "listInstances",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/fetchInstances?instanceName=instanceName+value",
  },
  {
    action: "createInstance",
    settings: {
      newInstanceName: "newInstanceName value",
      integration: "WHATSAPP-BAILEYS",
      qrcode: "true",
    },
    method: "POST",
    url: "https://service.test/instance/create",
    body: {
      instanceName: "newInstanceName value",
      integration: "WHATSAPP-BAILEYS",
      qrcode: true,
    },
  },
  {
    action: "connectInstance",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/connect/instanceName%20value",
  },
  {
    action: "connectionState",
    settings: {},
    method: "GET",
    url: "https://service.test/instance/connectionState/instanceName%20value",
  },
  {
    action: "setWebhook",
    settings: { webhook: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://service.test/webhook/set/instanceName%20value",
    body: {
      webhook: { k: "v" },
    },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new EvolutionApiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("EvolutionApiPlugin", () => {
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
    expect(name).toBe("EvolutionApiPlugin");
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
