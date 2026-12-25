import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ZhipuPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer apiKey value",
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
    action: "chat",
    settings: {
      model: "model value",
      systemPrompt: "systemPrompt value",
      prompt: "prompt value",
      temperature: "7",
      maxTokens: "7",
    },
    method: "POST",
    url: "https://service.test/chat/completions",
    body: {
      messages: [
        { role: "system", content: "systemPrompt value" },
        { role: "user", content: "prompt value" },
      ],
      model: "model value",
      temperature: 7,
      max_tokens: 7,
    },
  },
  {
    action: "chatMessages",
    settings: { model: "model value", messages: "{\"k\":\"v\"}", temperature: "7", maxTokens: "7" },
    method: "POST",
    url: "https://service.test/chat/completions",
    body: {
      model: "model value",
      messages: { k: "v" },
      temperature: 7,
      max_tokens: 7,
    },
  },
  {
    action: "embeddings",
    settings: { model: "model value", input: "a, b" },
    method: "POST",
    url: "https://service.test/embeddings",
    body: { model: "model value", input: ["a", "b"] },
  },
  {
    action: "createImage",
    settings: { model: "model value", prompt: "prompt value", size: "size value" },
    method: "POST",
    url: "https://service.test/images/generations",
    body: { model: "model value", prompt: "prompt value", size: "size value" },
  },
  {
    action: "createVideo",
    settings: { model: "model value", prompt: "prompt value", imageUrl: "imageUrl value" },
    method: "POST",
    url: "https://service.test/videos/generations",
    body: { model: "model value", prompt: "prompt value", image_url: "imageUrl value" },
  },
  {
    action: "getResult",
    settings: { taskId: "taskId value" },
    method: "GET",
    url: "https://service.test/async-result/taskId%20value",
  },
  {
    action: "textToSpeech",
    settings: { model: "model value", speechText: "speechText value", voice: "voice value" },
    method: "POST",
    url: "https://service.test/audio/speech",
    body: { model: "model value", input: "speechText value", voice: "voice value" },
  },
  {
    action: "transcribe",
    settings: { audio: "data:text/plain;base64,aGk=", model: "model value" },
    method: "POST",
    url: "https://service.test/audio/transcriptions",
    body: { file: "<file>", model: "model value" },
    bodyType: "multipart",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ZhipuPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ZhipuPlugin", () => {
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
    expect(name).toBe("ZhipuPlugin");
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
