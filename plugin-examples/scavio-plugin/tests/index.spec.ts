import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ScavioPlugin from "../src/index";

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
const baseUrl = "https://api.scavio.dev/api";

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
    action: "googleSearch",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/google",
    body: { query: "query value" },
  },
  {
    action: "googleNews",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/google/news",
    body: { query: "query value" },
  },
  {
    action: "googleMaps",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/google/maps/search",
    body: { query: "query value" },
  },
  {
    action: "googleShopping",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/google/shopping",
    body: { query: "query value" },
  },
  {
    action: "amazonSearch",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/amazon/search",
    body: { query: "query value" },
  },
  {
    action: "amazonProduct",
    settings: { asin: "asin value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/amazon/product",
    body: { asin: "asin value" },
  },
  {
    action: "walmartSearch",
    settings: { query: "query value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/walmart/search",
    body: { query: "query value" },
  },
  {
    action: "walmartProduct",
    settings: { productId: "productId value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/walmart/product",
    body: { product_id: "productId value" },
  },
  {
    action: "youtubeSearch",
    settings: { searchText: "searchText value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/youtube/search",
    body: { search: "searchText value" },
  },
  {
    action: "youtubeTranscript",
    settings: { videoId: "videoId value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/youtube/transcript",
    body: { video_id: "videoId value" },
  },
  {
    action: "redditSearch",
    settings: { query: "query value", cursor: "cursor value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/reddit/search",
    body: { query: "query value", cursor: "cursor value" },
  },
  {
    action: "subredditPosts",
    settings: { subreddit: "subreddit value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/reddit/subreddit/posts",
    body: { subreddit: "subreddit value" },
  },
  {
    action: "redditPost",
    settings: { postId: "postId value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/reddit/post",
    body: { post_id: "postId value" },
  },
  {
    action: "tiktokProfile",
    settings: { username: "username value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/tiktok/profile",
    body: { username: "username value" },
  },
  {
    action: "instagramProfile",
    settings: { username: "username value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v2/instagram/profile",
    body: { username: "username value" },
  },
  {
    action: "linkedinPerson",
    settings: { username: "username value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/linkedin/person",
    body: { username: "username value" },
  },
  {
    action: "linkedinCompany",
    settings: { company: "company value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/linkedin/company",
    body: { company: "company value" },
  },
  {
    action: "linkedinJobs",
    settings: { searchText: "searchText value", jobLocation: "jobLocation value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/linkedin/search/jobs",
    body: { search: "searchText value", location: "jobLocation value" },
  },
  {
    action: "extractPage",
    settings: { url: "url value" },
    method: "POST",
    url: "https://api.scavio.dev/api/v1/extract",
    body: { url: "url value" },
  },
  {
    action: "getUsage",
    settings: {},
    method: "GET",
    url: "https://api.scavio.dev/api/v1/usage",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ScavioPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ScavioPlugin", () => {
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
    expect(name).toBe("ScavioPlugin");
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
