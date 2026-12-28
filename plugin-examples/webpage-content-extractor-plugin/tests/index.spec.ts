import { afterEach, describe, expect, it, jest } from "@jest/globals";
import WebpageContentExtractorPlugin from "../src/index";

let parsedHtml = "";
let article: any;

class TestPlugin extends WebpageContentExtractorPlugin {
  protected override async libraries() {
    return {
      parseHTML: (html: string) => {
        parsedHtml = html;
        return { document: { head: null } };
      },
      Readability: class { parse() { return article; } },
      TurndownService: class { turndown() { return "# Title"; } },
    };
  }
}
const run = (settings: any) => new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);
const good = { title: "Title", content: "<h1>Title</h1>", textContent: " Hello   world \n\n  again " };

describe("WebpageContentExtractorPlugin", () => {
  afterEach(() => { jest.restoreAllMocks(); });

  it("extracts clean text from HTML", async () => {
    article = good;
    const result = await run({ action: "fromHtml", html: "<p>Hello</p>" });
    expect(result).toMatchObject({ ok: true, data: { title: "Title", content: "Hello world\nagain", length: 17, byline: null } });
    expect(parsedHtml).toContain("<body><p>Hello</p></body>");
  });

  it("returns Markdown or HTML and respects the maximum length", async () => {
    article = good;
    expect(((await run({ action: "fromHtml", html: "<p>x</p>", contentFormat: "markdown" })) as any).data.content).toBe("# Title");
    expect(((await run({ action: "fromHtml", html: "<p>x</p>", contentFormat: "html" })) as any).data.content).toBe("<h1>Title</h1>");
    expect(((await run({ action: "fromHtml", html: "<p>x</p>", maxLength: "5" })) as any).data.content).toBe("Hello");
  });

  it("downloads the page and sends the user agent", async () => {
    article = good;
    const fetchMock = jest.fn<any>().mockResolvedValue({ ok: true, url: "https://example.com/final", text: async () => "<html><body>x</body></html>" });
    globalThis.fetch = fetchMock as any;
    const result: any = await run({ action: "fromUrl", url: "https://example.com", userAgent: "bot" });
    expect(result.data.url).toBe("https://example.com/final");
    expect((fetchMock.mock.calls[0] as any)[1].headers["User-Agent"]).toBe("bot");
  });

  it("reports failures without throwing", async () => {
    globalThis.fetch = jest.fn<any>().mockResolvedValue({ ok: false, status: 404 }) as any;
    expect(await run({ action: "fromUrl", url: "https://example.com" })).toMatchObject({ ok: false, status: 404 });
    expect(await run({ action: "fromUrl", url: "file:///etc/passwd" })).toMatchObject({ ok: false });
    article = null;
    expect(await run({ action: "fromHtml", html: "<p></p>" })).toMatchObject({ ok: false });
    await expect(run({ action: "fromHtml" })).rejects.toThrow('"HTML" is required');
  });
});
