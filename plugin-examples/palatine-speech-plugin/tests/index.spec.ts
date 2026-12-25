import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import PalatineSpeechPlugin from "../src/index";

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
const baseUrl = "https://api.palatine.ru";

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
    action: "transcribe",
    settings: {
      speechModel: "speechModel value",
      language: "language value",
      numSpeakers: "7",
      file: "data:text/plain;base64,aGk=",
    },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/transcribe/do_transcribe?model=speechModel+value&language=language+value&num_speakers=7",
    body: { file: "<file>" },
    bodyType: "multipart",
  },
  {
    action: "transcribeUrl",
    settings: {
      sourceUrl: "sourceUrl value",
      speechModel: "speechModel value",
      language: "language value",
    },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/transcribe/do_transcribe_by_url",
    body: {
      source_url: "sourceUrl value",
      model: "speechModel value",
      language: "language value",
    },
  },
  {
    action: "getTranscription",
    settings: { taskId: "taskId value" },
    method: "GET",
    url: "https://api.palatine.ru/api/v1/transcribe/task_status/taskId%20value",
  },
  {
    action: "diarize",
    settings: { numSpeakers: "7", file: "data:text/plain;base64,aGk=" },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/diarization/do_diarize?num_speakers=7",
    body: { file: "<file>" },
    bodyType: "multipart",
  },
  {
    action: "getDiarization",
    settings: { taskId: "taskId value" },
    method: "GET",
    url: "https://api.palatine.ru/api/v1/diarization/task_status/taskId%20value",
  },
  {
    action: "analyzeSentiment",
    settings: { file: "data:text/plain;base64,aGk=" },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/sentiment_analysis/analyze_file",
    body: { file: "<file>" },
    bodyType: "multipart",
  },
  {
    action: "getSentiment",
    settings: { taskId: "taskId value" },
    method: "GET",
    url: "https://api.palatine.ru/api/v1/sentiment_analysis/task_status/taskId%20value",
  },
  {
    action: "summarizeText",
    settings: { summaryTask: "summaryTask value", prompt: "prompt value", text: "text value" },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/ai_service/summarize_text?task=summaryTask+value&prompt=prompt+value",
    body: "text value",
  },
  {
    action: "summarizeFile",
    settings: {
      summaryTask: "summaryTask value",
      prompt: "prompt value",
      file: "data:text/plain;base64,aGk=",
    },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/ai_service/summarize_file?task=summaryTask+value&prompt=prompt+value",
    body: { file: "<file>" },
    bodyType: "multipart",
  },
  {
    action: "getSummary",
    settings: { taskId: "taskId value" },
    method: "GET",
    url: "https://api.palatine.ru/api/v1/ai_service/task_status/taskId%20value",
  },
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
    url: "https://api.palatine.ru/api/llm/v1/chat/completions",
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
    url: "https://api.palatine.ru/api/llm/v1/chat/completions",
    body: {
      model: "model value",
      messages: { k: "v" },
      temperature: 7,
      max_tokens: 7,
    },
  },
  {
    action: "textToSpeech",
    settings: { model: "model value", speechText: "speechText value", voice: "voice value" },
    method: "POST",
    url: "https://api.palatine.ru/api/v1/audio/speech",
    body: { model: "model value", input: "speechText value", voice: "voice value" },
  },
  {
    action: "getBalance",
    settings: {},
    method: "GET",
    url: "https://api.palatine.ru/api/v1/account/balance",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new PalatineSpeechPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("PalatineSpeechPlugin", () => {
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
    expect(name).toBe("PalatineSpeechPlugin");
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
