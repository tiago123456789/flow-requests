import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ChatwootPlugin from "../src/index";

const connection: Record<string, string> = {
  baseUrl: "https://service.test",
  accessToken: "accessToken value",
  accountId: "accountId value",
};
const expectedHeaders: Record<string, string> = {
  api_access_token: "accessToken value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "accessToken";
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
    action: "sendMessage",
    settings: {
      conversationId: "conversationId value",
      message: "message value",
      messageType: "outgoing",
      isPrivate: "true",
    },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/messages",
    body: { content: "message value", message_type: "outgoing", private: true },
  },
  {
    action: "listMessages",
    settings: { conversationId: "conversationId value" },
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/messages",
  },
  {
    action: "createConversation",
    settings: {
      contactId: "contactId value",
      inboxId: "7",
      sourceId: "sourceId value",
      conversationStatus: "open",
    },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations",
    body: {
      contact_id: "contactId value",
      inbox_id: 7,
      source_id: "sourceId value",
      status: "open",
    },
  },
  {
    action: "getConversation",
    settings: { conversationId: "conversationId value" },
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value",
  },
  {
    action: "listConversations",
    settings: { conversationStatus: "open", inboxId: "7", page: "7" },
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations?status=open&inbox_id=7&page=7",
  },
  {
    action: "setStatus",
    settings: { conversationId: "conversationId value", conversationStatus: "open" },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/toggle_status",
    body: { status: "open" },
  },
  {
    action: "setPriority",
    settings: { conversationId: "conversationId value", priority: "urgent" },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/toggle_priority",
    body: { priority: "urgent" },
  },
  {
    action: "assignConversation",
    settings: { conversationId: "conversationId value", assigneeId: "7", teamId: "7" },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/assignments",
    body: { assignee_id: 7, team_id: 7 },
  },
  {
    action: "setLabels",
    settings: { conversationId: "conversationId value", labels: "a, b" },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/conversations/conversationId%20value/labels",
    body: { labels: ["a", "b"] },
  },
  {
    action: "createContact",
    settings: {
      contactName: "contactName value",
      email: "email value",
      phoneNumber: "phoneNumber value",
      identifier: "identifier value",
      inboxId: "7",
      customAttributes: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://service.test/api/v1/accounts/accountId%20value/contacts",
    body: {
      name: "contactName value",
      email: "email value",
      phone_number: "phoneNumber value",
      identifier: "identifier value",
      inbox_id: 7,
      custom_attributes: { k: "v" },
    },
  },
  {
    action: "updateContact",
    settings: {
      contactId: "contactId value",
      contactName: "contactName value",
      email: "email value",
      phoneNumber: "phoneNumber value",
      identifier: "identifier value",
      customAttributes: "{\"k\":\"v\"}",
    },
    method: "PATCH",
    url: "https://service.test/api/v1/accounts/accountId%20value/contacts/contactId%20value",
    body: {
      name: "contactName value",
      email: "email value",
      phone_number: "phoneNumber value",
      identifier: "identifier value",
      custom_attributes: { k: "v" },
    },
  },
  {
    action: "getContact",
    settings: { contactId: "contactId value" },
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/contacts/contactId%20value",
  },
  {
    action: "searchContacts",
    settings: { query: "query value", page: "7" },
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/contacts/search?q=query+value&page=7",
  },
  {
    action: "deleteContact",
    settings: { contactId: "contactId value" },
    method: "DELETE",
    url: "https://service.test/api/v1/accounts/accountId%20value/contacts/contactId%20value",
  },
  {
    action: "listInboxes",
    settings: {},
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/inboxes",
  },
  {
    action: "listAgents",
    settings: {},
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/agents",
  },
  {
    action: "listTeams",
    settings: {},
    method: "GET",
    url: "https://service.test/api/v1/accounts/accountId%20value/teams",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ChatwootPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ChatwootPlugin", () => {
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
    expect(name).toBe("ChatwootPlugin");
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
