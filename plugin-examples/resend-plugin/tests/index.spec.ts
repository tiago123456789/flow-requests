import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ResendPlugin from "../src/index";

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
const baseUrl = "https://api.resend.com";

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
    action: "sendEmail",
    settings: {
      from: "from value",
      to: "a, b",
      subject: "subject value",
      html: "html value",
      text: "text value",
      cc: "a, b",
      bcc: "a, b",
      replyTo: "a, b",
      scheduledAt: "scheduledAt value",
      attachments: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://api.resend.com/emails",
    body: {
      from: "from value",
      to: ["a", "b"],
      subject: "subject value",
      html: "html value",
      text: "text value",
      cc: ["a", "b"],
      bcc: ["a", "b"],
      reply_to: ["a", "b"],
      scheduled_at: "scheduledAt value",
      attachments: { k: "v" },
    },
  },
  {
    action: "sendBatch",
    settings: { emails: "{\"k\":\"v\"}" },
    method: "POST",
    url: "https://api.resend.com/emails/batch",
    body: { k: "v" },
  },
  {
    action: "getEmail",
    settings: { emailId: "emailId value" },
    method: "GET",
    url: "https://api.resend.com/emails/emailId%20value",
  },
  {
    action: "listEmails",
    settings: { limit: "7" },
    method: "GET",
    url: "https://api.resend.com/emails?limit=7",
  },
  {
    action: "cancelEmail",
    settings: { emailId: "emailId value" },
    method: "POST",
    url: "https://api.resend.com/emails/emailId%20value/cancel",
  },
  {
    action: "createContact",
    settings: {
      email: "email value",
      firstName: "firstName value",
      lastName: "lastName value",
      unsubscribed: "true",
    },
    method: "POST",
    url: "https://api.resend.com/contacts",
    body: {
      email: "email value",
      first_name: "firstName value",
      last_name: "lastName value",
      unsubscribed: true,
    },
  },
  {
    action: "getContact",
    settings: { contactRef: "contactRef value" },
    method: "GET",
    url: "https://api.resend.com/contacts/contactRef%20value",
  },
  {
    action: "updateContact",
    settings: {
      contactRef: "contactRef value",
      firstName: "firstName value",
      lastName: "lastName value",
      unsubscribed: "true",
    },
    method: "PATCH",
    url: "https://api.resend.com/contacts/contactRef%20value",
    body: { first_name: "firstName value", last_name: "lastName value", unsubscribed: true },
  },
  {
    action: "deleteContact",
    settings: { contactRef: "contactRef value" },
    method: "DELETE",
    url: "https://api.resend.com/contacts/contactRef%20value",
  },
  {
    action: "listContacts",
    settings: { limit: "7" },
    method: "GET",
    url: "https://api.resend.com/contacts?limit=7",
  },
  {
    action: "listSegments",
    settings: { limit: "7" },
    method: "GET",
    url: "https://api.resend.com/segments?limit=7",
  },
  {
    action: "createBroadcast",
    settings: {
      segmentId: "segmentId value",
      from: "from value",
      subject: "subject value",
      html: "html value",
      text: "text value",
      broadcastName: "broadcastName value",
    },
    method: "POST",
    url: "https://api.resend.com/broadcasts",
    body: {
      segment_id: "segmentId value",
      from: "from value",
      subject: "subject value",
      html: "html value",
      text: "text value",
      name: "broadcastName value",
    },
  },
  {
    action: "sendBroadcast",
    settings: { broadcastId: "broadcastId value", scheduledAt: "scheduledAt value" },
    method: "POST",
    url: "https://api.resend.com/broadcasts/broadcastId%20value/send",
    body: { scheduled_at: "scheduledAt value" },
  },
  {
    action: "listTemplates",
    settings: { limit: "7" },
    method: "GET",
    url: "https://api.resend.com/templates?limit=7",
  },
  {
    action: "listDomains",
    settings: {},
    method: "GET",
    url: "https://api.resend.com/domains",
  },
  {
    action: "verifyDomain",
    settings: { domainId: "domainId value" },
    method: "POST",
    url: "https://api.resend.com/domains/domainId%20value/verify",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ResendPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ResendPlugin", () => {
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
    expect(name).toBe("ResendPlugin");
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
