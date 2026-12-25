import { beforeEach, describe, expect, it } from "@jest/globals";
import PuppeteerPlugin from "../src/index";

const calls: any[] = [];
let gotoError: Error | undefined;
const record = (name: string, value?: any) => async (...args: any[]) => { calls.push([name, ...args]); return value; };
const page = {
  setDefaultTimeout: (ms: number) => calls.push(["timeout", ms]),
  setExtraHTTPHeaders: record("headers"),
  setViewport: record("viewport"),
  goto: async (...args: any[]) => { calls.push(["goto", ...args]); if (gotoError) throw gotoError; return { status: () => 200 }; },
  waitForSelector: record("waitForSelector"),
  screenshot: record("screenshot", new Uint8Array([104, 105])),
  pdf: record("pdf", new Uint8Array([104, 105])),
  $$eval: record("eval", ["<h1>A</h1>"]),
  content: async () => "<html></html>",
  title: async () => "Title",
  url: () => "https://example.com/",
  close: record("close"),
};
const browser = { newPage: async () => page, disconnect: record("disconnect") };
class TestPlugin extends PuppeteerPlugin {
  protected override async library() {
    return { connect: async (options: any) => { calls.push(["connect", options]); return browser; } };
  }
}
const endpoint = "wss://chrome.test?token=secret-token";
const run = (settings: any) =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { browserWSEndpoint: endpoint, ...settings } } as any);
const named = (name: string) => calls.find(([call]) => call === name);

describe("PuppeteerPlugin", () => {
  beforeEach(() => { calls.length = 0; gotoError = undefined; });

  it("returns the page content and closes only its page", async () => {
    const result = await run({ action: "getContent", url: "https://example.com", viewportWidth: "800", headers: '{"X-A":"1"}' });
    expect(result).toMatchObject({ ok: true, data: { status: 200, title: "Title", content: "<html></html>" } });
    expect(named("connect")[1]).toEqual({ browserWSEndpoint: endpoint });
    expect(named("viewport")[1]).toEqual({ width: 800, height: 800 });
    expect(named("headers")[1]).toEqual({ "X-A": "1" });
    expect(calls.slice(-2).map(([name]) => name)).toEqual(["close", "disconnect"]);
  });

  it("returns matching elements", async () => {
    expect(await run({ action: "getContent", url: "https://example.com", selector: "h1" })).toMatchObject({ data: { content: ["<h1>A</h1>"] } });
  });

  it("creates screenshots and PDFs", async () => {
    expect(await run({ action: "screenshot", url: "https://example.com", imageType: "jpeg", fullPage: "true" }))
      .toEqual({ ok: true, data: { base64: "aGk=", mimeType: "image/jpeg", fileName: "screenshot.jpeg" } });
    expect(named("screenshot")[1]).toEqual({ type: "jpeg", fullPage: true });
    expect(await run({ action: "pdf", url: "https://example.com" })).toMatchObject({ data: { mimeType: "application/pdf" } });
    expect(named("pdf")[1]).toEqual({ format: "A4", landscape: false, printBackground: true });
  });

  it("runs a custom script", async () => {
    expect(await run({ action: "runScript", script: "return { title: await page.title() };" })).toEqual({ ok: true, data: { title: "Title" } });
    expect(named("goto")).toBeUndefined();
  });

  it("cleans up after a failure and hides the endpoint", async () => {
    gotoError = new Error(`failed at ${endpoint}`);
    const result: any = await run({ action: "getContent", url: "https://example.com" });
    expect(result.ok).toBe(false);
    expect(result.error).not.toContain("secret-token");
    expect(named("disconnect")).toBeDefined();
  });

  it("requires a URL", async () => {
    await expect(run({ action: "pdf" })).rejects.toThrow("is required");
  });
});
