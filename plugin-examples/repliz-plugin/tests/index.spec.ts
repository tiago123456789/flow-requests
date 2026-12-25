import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ReplizPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  accessKey: "accessKey value",
  secretKey: "secretKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Basic YWNjZXNzS2V5IHZhbHVlOnNlY3JldEtleSB2YWx1ZQ==",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "secretKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://service.test/public";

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
    action: "listAccounts",
    settings: { search: "search value" },
    method: "GET",
    url: "https://service.test/public/account?search=search+value",
  },
  {
    action: "schedulePost",
    settings: {
      accountId: "accountId value",
      scheduleAt: "scheduleAt value",
      contentType: "contentType value",
      title: "title value",
      description: "description value",
      medias: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://service.test/public/schedule",
    body: {
      accountId: "accountId value",
      scheduleAt: "scheduleAt value",
      type: "contentType value",
      title: "title value",
      description: "description value",
      medias: { k: "v" },
    },
  },
  {
    action: "listSchedules",
    settings: { accountIds: "a, b", statusFilter: "statusFilter value", search: "search value" },
    method: "GET",
    url: "https://service.test/public/schedule?accountIds=a&accountIds=b&status=statusFilter+value&search=search+value",
  },
  {
    action: "getSchedule",
    settings: { scheduleId: "scheduleId value" },
    method: "GET",
    url: "https://service.test/public/schedule/scheduleId%20value",
  },
  {
    action: "retrySchedule",
    settings: { scheduleId: "scheduleId value" },
    method: "PUT",
    url: "https://service.test/public/schedule/scheduleId%20value/retry",
  },
  {
    action: "deleteSchedule",
    settings: { scheduleId: "scheduleId value" },
    method: "DELETE",
    url: "https://service.test/public/schedule/scheduleId%20value",
  },
  {
    action: "listContent",
    settings: { accountIds: "a, b", search: "search value" },
    method: "GET",
    url: "https://service.test/public/content?accountIds=a&accountIds=b&search=search+value",
  },
  {
    action: "getContentStatistics",
    settings: { contentId: "contentId value" },
    method: "GET",
    url: "https://service.test/public/content/contentId%20value/statistic",
  },
  {
    action: "listComments",
    settings: { accountIds: "a, b", statusFilter: "statusFilter value", search: "search value" },
    method: "GET",
    url: "https://service.test/public/comment?accountIds=a&accountIds=b&status=statusFilter+value&search=search+value",
  },
  {
    action: "replyToComment",
    settings: { commentId: "commentId value", message: "message value" },
    method: "POST",
    url: "https://service.test/public/comment/commentId%20value",
    body: { text: "message value" },
  },
  {
    action: "listChats",
    settings: { accountIds: "a, b", search: "search value" },
    method: "GET",
    url: "https://service.test/public/chat?accountIds=a&accountIds=b&search=search+value",
  },
  {
    action: "listChatMessages",
    settings: { chatId: "chatId value" },
    method: "GET",
    url: "https://service.test/public/chat/chatId%20value/message",
  },
  {
    action: "sendChatMessage",
    settings: { chatId: "chatId value", message: "message value" },
    method: "POST",
    url: "https://service.test/public/chat/chatId%20value/message",
    body: { type: "text", text: "message value" },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ReplizPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ReplizPlugin", () => {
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
    expect(name).toBe("ReplizPlugin");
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
