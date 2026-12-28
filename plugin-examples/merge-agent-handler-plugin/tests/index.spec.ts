import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import MergeAgentHandlerPlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  Authorization: "Bearer apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = {
  message: "rejected",
  error: {
    message: "rejected",
  },
};
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://ah-api.merge.dev/api/v1";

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
    action: "searchTools",
    settings: {
      toolPackId: "toolPackId value",
      registeredUserId: "registeredUserId value",
      intent: "intent value",
      limit: "7",
    },
    method: "POST",
    url: "https://ah-api.merge.dev/api/v1/tool-packs/toolPackId%20value/registered-users/registeredUserId%20value/search",
    body: { intent: "intent value", max_results: 7 },
  },
  {
    action: "runTool",
    settings: {
      toolPackId: "toolPackId value",
      registeredUserId: "registeredUserId value",
      toolName: "toolName value",
      toolArguments: "{\"k\":\"v\"}",
    },
    method: "POST",
    url: "https://ah-api.merge.dev/api/v1/tool-packs/toolPackId%20value/registered-users/registeredUserId%20value/mcp",
    body: {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "toolName value",
        arguments: { k: "v" },
      },
    },
  },
  {
    action: "listTools",
    settings: { toolPackId: "toolPackId value", registeredUserId: "registeredUserId value" },
    method: "POST",
    url: "https://ah-api.merge.dev/api/v1/tool-packs/toolPackId%20value/registered-users/registeredUserId%20value/mcp",
    body: { jsonrpc: "2.0", id: 1, method: "tools/list" },
  },
  {
    action: "listToolPacks",
    settings: {},
    method: "GET",
    url: "https://ah-api.merge.dev/api/v1/tool-packs/",
  },
  {
    action: "getToolPack",
    settings: { toolPackId: "toolPackId value" },
    method: "GET",
    url: "https://ah-api.merge.dev/api/v1/tool-packs/toolPackId%20value/",
  },
  {
    action: "listUsers",
    settings: {},
    method: "GET",
    url: "https://ah-api.merge.dev/api/v1/registered-users",
  },
  {
    action: "createUser",
    settings: {
      originUserId: "originUserId value",
      originUserName: "originUserName value",
      userType: "HUMAN",
    },
    method: "POST",
    url: "https://ah-api.merge.dev/api/v1/registered-users",
    body: {
      origin_user_id: "originUserId value",
      origin_user_name: "originUserName value",
      user_type: "HUMAN",
    },
  },
  {
    action: "getUser",
    settings: { registeredUserId: "registeredUserId value" },
    method: "GET",
    url: "https://ah-api.merge.dev/api/v1/registered-users/registeredUserId%20value",
  },
  {
    action: "deleteUser",
    settings: { registeredUserId: "registeredUserId value" },
    method: "DELETE",
    url: "https://ah-api.merge.dev/api/v1/registered-users/registeredUserId%20value",
  },
  {
    action: "createLinkToken",
    settings: { registeredUserId: "registeredUserId value", connector: "connector value" },
    method: "POST",
    url: "https://ah-api.merge.dev/api/v1/registered-users/registeredUserId%20value/link-token",
    body: { connector: "connector value" },
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new MergeAgentHandlerPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("MergeAgentHandlerPlugin", () => {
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
    expect(name).toBe("MergeAgentHandlerPlugin");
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
