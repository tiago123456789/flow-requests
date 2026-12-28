import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ZApiPlugin from "../src/index";

const connection: Record<string, string> = {
  instanceId: "test",
  instanceToken: "test",
  clientToken: "clientToken value",
};
const expectedHeaders: Record<string, string> = {
  "Client-Token": "clientToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "instanceToken";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.z-api.io/instances/test/token/test";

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
    settings: { phone: "phone value", message: "message value", delayMessage: "7" },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-text",
    body: { phone: "phone value", message: "message value", delayMessage: 7 },
  },
  {
    action: "sendImage",
    settings: {
      phone: "phone value",
      media: "media value",
      caption: "caption value",
      viewOnce: "true",
      delayMessage: "7",
    },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-image",
    body: {
      phone: "phone value",
      image: "media value",
      caption: "caption value",
      viewOnce: true,
      delayMessage: 7,
    },
  },
  {
    action: "sendVideo",
    settings: {
      phone: "phone value",
      media: "media value",
      caption: "caption value",
      viewOnce: "true",
      delayMessage: "7",
    },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-video",
    body: {
      phone: "phone value",
      video: "media value",
      caption: "caption value",
      viewOnce: true,
      delayMessage: 7,
    },
  },
  {
    action: "sendAudio",
    settings: { phone: "phone value", media: "media value", viewOnce: "true", delayMessage: "7" },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-audio",
    body: { phone: "phone value", audio: "media value", viewOnce: true, delayMessage: 7 },
  },
  {
    action: "sendDocument",
    settings: {
      extension: "extension value",
      phone: "phone value",
      media: "media value",
      fileName: "fileName value",
      caption: "caption value",
      delayMessage: "7",
    },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-document/extension%20value",
    body: {
      phone: "phone value",
      document: "media value",
      fileName: "fileName value",
      caption: "caption value",
      delayMessage: 7,
    },
  },
  {
    action: "sendSticker",
    settings: { phone: "phone value", media: "media value" },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-sticker",
    body: { phone: "phone value", sticker: "media value" },
  },
  {
    action: "sendGif",
    settings: { phone: "phone value", media: "media value" },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-gif",
    body: { phone: "phone value", gif: "media value" },
  },
  {
    action: "sendLocation",
    settings: {
      phone: "phone value",
      title: "title value",
      address: "address value",
      latitude: "7",
      longitude: "7",
    },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-location",
    body: {
      phone: "phone value",
      title: "title value",
      address: "address value",
      latitude: 7,
      longitude: 7,
    },
  },
  {
    action: "sendOptionList",
    settings: {
      phone: "phone value",
      message: "message value",
      optionTitle: "optionTitle value",
      buttonLabel: "buttonLabel value",
      options: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.z-api.io/instances/test/token/test/send-option-list",
    body: {
      phone: "phone value",
      message: "message value",
      optionList: {
        title: "optionTitle value",
        buttonLabel: "buttonLabel value",
        options: { k: "v" },
      },
    },
  },
  {
    action: "checkNumber",
    settings: { phone: "phone value" },
    method: "GET",
    url: "https://api.z-api.io/instances/test/token/test/phone-exists/phone%20value",
  },
  {
    action: "getStatus",
    settings: {},
    method: "GET",
    url: "https://api.z-api.io/instances/test/token/test/status",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ZApiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ZApiPlugin", () => {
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
    expect(name).toBe("ZApiPlugin");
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
