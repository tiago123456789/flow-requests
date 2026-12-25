import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import RyzeApiPlugin from "../src/index";

const connection: Record<string, string> = {
  token: "token value",
  instance: "instance value",
};
const expectedHeaders: Record<string, string> = {
  token: "token value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "token";
const hasCustomRequest: boolean = true;
const baseUrl = "https://ryzeapi.cloud";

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
    settings: { number: "number value", message: "message value" },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/text/instance%20value",
    body: { number: "number value", message: "message value" },
  },
  {
    action: "sendMedia",
    settings: {
      number: "number value",
      mediaType: "image",
      mediaUrl: "mediaUrl value",
      caption: "caption value",
      fileName: "fileName value",
      mimeType: "mimeType value",
      isVoice: "true",
    },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/media/instance%20value",
    body: {
      number: "number value",
      mediaType: "image",
      mediaUrl: "mediaUrl value",
      message: "caption value",
      fileName: "fileName value",
      mimeType: "mimeType value",
      isVoice: true,
    },
  },
  {
    action: "sendContacts",
    settings: { number: "number value", contacts: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/contact/instance%20value",
    body: {
      number: "number value",
      vcard: { k: "v" },
    },
  },
  {
    action: "sendLocation",
    settings: {
      number: "number value",
      latitude: "7",
      longitude: "7",
      placeName: "placeName value",
      address: "address value",
    },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/location/instance%20value",
    body: {
      number: "number value",
      latitude: 7,
      longitude: 7,
      name: "placeName value",
      address: "address value",
    },
  },
  {
    action: "sendPoll",
    settings: {
      number: "number value",
      question: "question value",
      pollOptions: "a, b",
      maxAnswer: "7",
    },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/poll/instance%20value",
    body: {
      number: "number value",
      question: "question value",
      options: ["a", "b"],
      maxAnswer: 7,
    },
  },
  {
    action: "sendPix",
    settings: {
      number: "number value",
      merchantName: "merchantName value",
      pixKeyType: "CPF",
      pixKey: "pixKey value",
    },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/pix/instance%20value",
    body: {
      number: "number value",
      merchantName: "merchantName value",
      pixKeyType: "CPF",
      pixKey: "pixKey value",
    },
  },
  {
    action: "reactToMessage",
    settings: {
      number: "number value",
      messageId: "messageId value",
      emoji: "emoji value",
      fromMe: "true",
    },
    method: "POST",
    url: "https://ryzeapi.cloud/api/message/reaction/instance%20value",
    body: {
      number: "number value",
      messageId: "messageId value",
      reaction: "emoji value",
      fromMe: true,
    },
  },
  {
    action: "getHistory",
    settings: { number: "number value", count: "7" },
    method: "POST",
    url: "https://ryzeapi.cloud/api/chat/history/instance%20value",
    body: { number: "number value", count: 7 },
  },
  {
    action: "markRead",
    settings: { number: "number value", messageIds: "messageIds value" },
    method: "POST",
    url: "https://ryzeapi.cloud/api/chat/markRead/instance%20value",
    body: { number: "number value", messageId: "messageIds value" },
  },
  {
    action: "setPresence",
    settings: { number: "number value", presenceState: "presenceState value", duration: "7" },
    method: "POST",
    url: "https://ryzeapi.cloud/api/chat/presence/instance%20value",
    body: { number: "number value", state: "presenceState value", duration: 7 },
  },
  {
    action: "listContacts",
    settings: {},
    method: "GET",
    url: "https://ryzeapi.cloud/api/chat/contacts/instance%20value",
  },
  {
    action: "listInstances",
    settings: {},
    method: "GET",
    url: "https://ryzeapi.cloud/api/instance/list",
  },
  {
    action: "createInstance",
    settings: {},
    method: "POST",
    url: "https://ryzeapi.cloud/api/instance/new",
  },
  {
    action: "connectInstance",
    settings: {},
    method: "GET",
    url: "https://ryzeapi.cloud/api/instance/connect/instance%20value",
  },
  {
    action: "getProfile",
    settings: {},
    method: "GET",
    url: "https://ryzeapi.cloud/api/profile/getAccount/instance%20value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new RyzeApiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("RyzeApiPlugin", () => {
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
    expect(name).toBe("RyzeApiPlugin");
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
