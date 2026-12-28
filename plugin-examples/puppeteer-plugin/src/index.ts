import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values, toBase64 } from "./action-plugin";
import { definition } from "./definition";

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;

class PuppeteerPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. Puppeteer loads only on the server. */
  protected async library(): Promise<any> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { default: puppeteer } = await import(/* webpackIgnore: true */ "puppeteer-core");
    return puppeteer;
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    const puppeteer = await this.library();
    const browser = await puppeteer.connect({ browserWSEndpoint: v.browserWSEndpoint });
    let page: any;
    try {
      page = await browser.newPage();
      page.setDefaultTimeout(v.timeout);
      if (v.headers) await page.setExtraHTTPHeaders(v.headers);
      if (v.viewportWidth || v.viewportHeight) {
        await page.setViewport({ width: v.viewportWidth ?? 1280, height: v.viewportHeight ?? 800 });
      }
      const response = v.url ? await page.goto(v.url, { waitUntil: v.waitUntil, timeout: v.timeout }) : undefined;
      if (v.waitForSelector) await page.waitForSelector(v.waitForSelector, { timeout: v.timeout });
      return { ok: true, data: await this.perform(action, page, browser, response, v) };
    } finally {
      // The browser is shared or remote: close only the page this step opened.
      await page?.close().catch(() => {});
      await Promise.resolve(browser.disconnect()).catch(() => {});
    }
  }

  private async perform(action: string, page: any, browser: any, response: any, v: Values): Promise<unknown> {
    if (action === "screenshot") {
      const bytes = await page.screenshot({ type: v.imageType, fullPage: v.fullPage });
      return { base64: toBase64(bytes), mimeType: `image/${v.imageType}`, fileName: `screenshot.${v.imageType}` };
    }
    if (action === "pdf") {
      const bytes = await page.pdf({ format: v.paperFormat, landscape: v.landscape, printBackground: v.printBackground });
      return { base64: toBase64(bytes), mimeType: "application/pdf", fileName: "page.pdf" };
    }
    if (action === "runScript") return (await new AsyncFunction("page", "browser", v.script)(page, browser)) ?? null;
    return {
      url: page.url(),
      status: response?.status() ?? null,
      title: await page.title(),
      content: v.selector
        ? await page.$$eval(v.selector, (elements: any[]) => elements.map((element) => element.outerHTML))
        : await page.content(),
    };
  }
}

export default PuppeteerPlugin;
