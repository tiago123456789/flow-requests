import type { NodeReturn } from "core-package-mini-n8n";
import * as handlebarsModule from "handlebars";
import { ActionPlugin, type Values } from "./action-plugin";
import { definition } from "./definition";

// The browser and Deno bundles expose this CommonJS package in different ways.
const Handlebars: typeof handlebarsModule = (handlebarsModule as any).default ?? handlebarsModule;

/** An isolated instance, so the helpers do not leak into other plugins. */
const handlebars = Handlebars.create();
handlebars.registerHelper({
  uppercase: (value: unknown) => String(value ?? "").toUpperCase(),
  lowercase: (value: unknown) => String(value ?? "").toLowerCase(),
  json: (value: unknown) => new Handlebars.SafeString(JSON.stringify(value, null, 2) ?? ""),
  default: (value: unknown, fallback: unknown) => (value === undefined || value === null || value === "" ? fallback : value),
  eq: (a: unknown, b: unknown) => a === b,
  gt: (a: number, b: number) => a > b,
  lt: (a: number, b: number) => a < b,
  formatNumber: (value: unknown, locale: unknown) =>
    Number(value).toLocaleString(typeof locale === "string" ? locale : "en-US"),
  formatDate: (value: any, locale: unknown) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value ?? "");
    return date.toLocaleDateString(typeof locale === "string" ? locale : "en-US", { timeZone: "UTC" });
  },
});

class DocumentGeneratorPlugin extends ActionPlugin {
  protected readonly definition = definition;
  protected override readonly rawFields = ["template"];

  protected async run(action: string, v: Values): Promise<NodeReturn> {
    let source: string = v.template;
    if (action === "renderFromUrl") {
      if (!/^https?:\/\//i.test(v.templateUrl)) throw new Error("The template URL must start with http:// or https://.");
      const response = await fetch(v.templateUrl);
      if (!response.ok) {
        return { ok: false, error: `Could not download the template (HTTP ${response.status}).`, status: response.status };
      }
      source = await response.text();
    }
    const render = handlebars.compile(source, { noEscape: !v.escapeHtml });
    if (action === "renderList") {
      if (!Array.isArray(v.items)) throw new Error("Items must be a JSON array.");
      return { ok: true, data: render({ items: v.items }) };
    }
    return { ok: true, data: Array.isArray(v.data) ? v.data.map((item) => render(item)) : render(v.data) };
  }
}

export default DocumentGeneratorPlugin;
