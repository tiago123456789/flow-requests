import type { NodeReturn } from "core-package-mini-n8n";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

class WebpageContentExtractorPlugin extends ActionPlugin {
  protected readonly definition = definition;

  /** Overridden in tests. These libraries load only on the server. */
  protected async libraries(): Promise<{ parseHTML: any; Readability: any; TurndownService: any }> {
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { parseHTML } = await import(/* webpackIgnore: true */ "linkedom");
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { Readability } = await import(/* webpackIgnore: true */ "@mozilla/readability");
    // @ts-ignore Kept out of the bundle and installed with the plugin.
    const { default: TurndownService } = await import(/* webpackIgnore: true */ "turndown");
    return { parseHTML, Readability, TurndownService };
  }

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    let html: string = v.html;
    let address: string | undefined = v.baseUrl;
    if (action === "fromUrl") {
      if (!/^https?:\/\//i.test(v.url)) throw new Error("The URL must start with http:// or https://.");
      const response = await fetch(v.url, {
        headers: { Accept: "text/html,application/xhtml+xml", ...(v.userAgent ? { "User-Agent": v.userAgent } : {}) },
      });
      if (!response.ok) return { ok: false, error: `The page answered with status ${response.status}.`, status: response.status };
      html = await response.text();
      address = response.url || v.url;
    }

    const { parseHTML, Readability, TurndownService } = await this.libraries();
    const { document } = parseHTML(/<html[\s>]/i.test(html) ? html : `<!doctype html><html><head></head><body>${html}</body></html>`);
    if (address && document.head && !document.querySelector("base")) {
      const base = document.createElement("base");
      base.setAttribute("href", address);
      document.head.prepend(base);
    }
    const article = new Readability(document).parse();
    if (!article?.textContent?.trim()) return { ok: false, error: "No readable content was found in this page." };

    const text = article.textContent.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
    let content = text;
    if (v.contentFormat === "html") content = article.content;
    else if (v.contentFormat === "markdown") {
      content = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" }).turndown(article.content);
    }
    return {
      ok: true,
      data: {
        url: address ?? null,
        title: article.title ?? null,
        byline: article.byline ?? null,
        excerpt: article.excerpt ?? null,
        siteName: article.siteName ?? null,
        lang: article.lang ?? null,
        publishedTime: article.publishedTime ?? null,
        length: text.length,
        content: v.maxLength ? content.slice(0, v.maxLength) : content,
      },
    };
  }
}

export default WebpageContentExtractorPlugin;
