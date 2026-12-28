import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import ScraperApiPlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {};
const tokenResponse: unknown = null;
const failureResponse: unknown = null;
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.scraperapi.com";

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
    action: "scrape",
    settings: {
      url: "url value",
      render: "true",
      countryCode: "countryCode value",
      premium: "true",
      outputFormat: "markdown",
      autoparse: "true",
      waitForSelector: "waitForSelector value",
    },
    method: "GET",
    url: "https://api.scraperapi.com/?api_key=apiKey+value&url=url+value&render=true&country_code=countryCode+value&premium=true&output_format=markdown&autoparse=true&wait_for_selector=waitForSelector+value",
  },
  {
    action: "googleSearch",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/google/search?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "googleNews",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/google/news?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "googleShopping",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/google/shopping?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "googleJobs",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/google/jobs?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "amazonProduct",
    settings: { asin: "asin value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/amazon/product?api_key=apiKey+value&asin=asin+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "amazonSearch",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/amazon/search?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "walmartSearch",
    settings: { query: "query value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/walmart/search?api_key=apiKey+value&query=query+value",
  },
  {
    action: "walmartProduct",
    settings: { productId: "productId value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/walmart/product?api_key=apiKey+value&product_id=productId+value",
  },
  {
    action: "ebaySearch",
    settings: { query: "query value", countryCode: "countryCode value", tld: "tld value" },
    method: "GET",
    url: "https://api.scraperapi.com/structured/ebay/search/v2?api_key=apiKey+value&query=query+value&country_code=countryCode+value&tld=tld+value",
  },
  {
    action: "startCrawl",
    settings: {
      url: "url value",
      maxDepth: "7",
      urlRegexpInclude: "urlRegexpInclude value",
      callbackUrl: "callbackUrl value",
    },
    method: "POST",
    url: "https://crawler.scraperapi.com/job?api_key=apiKey+value",
    body: {
      callback: { type: "webhook", webhook: "callbackUrl value" },
      api_key: "apiKey value",
      start_url: "url value",
      max_depth: 7,
      url_regexp_include: "urlRegexpInclude value",
    },
  },
  {
    action: "getCrawl",
    settings: { jobId: "jobId value" },
    method: "GET",
    url: "https://crawler.scraperapi.com/job/jobId%20value/status?api_key=apiKey+value",
  },
  {
    action: "getAccount",
    settings: {},
    method: "GET",
    url: "https://api.scraperapi.com/account?api_key=apiKey+value",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new ScraperApiPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("ScraperApiPlugin", () => {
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
    expect(name).toBe("ScraperApiPlugin");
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
