import type { NodeReturn } from "core-package-mini-n8n";
import {
  ActionPlugin,
  type ActionDefinition,
  type PluginDefinition,
  type Values,
  loadFile,
  toBase64,
} from "./action-plugin";

export interface RestAction extends ActionDefinition {
  method: string;
  /** Path appended to the base URL. `{setting}` placeholders are URL encoded. */
  path: string;
  /** Overrides the plugin base URL for this action. */
  baseUrl?: string;
  /** Query parameter -> setting name. */
  query?: Record<string, string>;
  /** Body key -> setting name. Dots create nested objects; "*" makes the setting the whole body. */
  body?: Record<string, string>;
  /** Fixed body values. */
  constants?: Record<string, unknown>;
  bodyType?: "json" | "form" | "multipart";
  /** Sends the body object inside a one-item array. */
  bodyArray?: boolean;
}

export interface RestDefinition extends PluginDefinition<RestAction> {
  baseUrl: string;
  /** Header -> template such as "Bearer {apiKey}". Skipped when a setting is empty. */
  headers?: Record<string, string>;
  /** Query parameters sent with every request, as templates. */
  authQuery?: Record<string, string>;
  /** Settings used as HTTP Basic user and password. */
  basicAuth?: [string, string];
  /** Exchanges the connection settings for an access token before the request. */
  token?: {
    url: string;
    bodyType: "json" | "form";
    body: Record<string, string>;
    path: string;
    header: string;
    prefix: string;
  };
  /** Marks a 2xx response as failed when a value equals `equals`, or exists if `equals` is omitted. */
  failures?: Array<{ path: string; equals?: unknown }>;
}

const getPath = (value: any, path: string) =>
  path.split(".").reduce((current, key) => current?.[key], value);

function setPath(target: Record<string, any>, path: string, value: unknown) {
  const keys = path.split(".");
  const last = keys.pop()!;
  let current = target;
  keys.forEach((key, index) => {
    const next = keys[index + 1] ?? last;
    current = current[key] ??= /^\d+$/.test(next) ? [] : {};
  });
  current[last] = value;
}

function appendQuery(url: URL, key: string, value: unknown) {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) value.forEach((item) => appendQuery(url, key, item));
  else url.searchParams.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
}

function errorMessage(data: any, status: number): string {
  if (typeof data === "string" && data.trim()) return data.trim().slice(0, 500);
  const candidates = [
    data?.error?.message, data?.detail?.message, data?.error_description, data?.message, data?.error, data?.detail,
    data?.msg, data?.errors?.[0]?.message, data?.errors, data?.response?.message,
  ];
  const found = candidates.find((item) => item !== undefined && item !== null && item !== "");
  if (found === undefined) return `Request failed (HTTP ${status}).`;
  return typeof found === "string" ? found : JSON.stringify(found).slice(0, 1000);
}

/** Runs actions that are each described by one HTTP request. */
export abstract class RestPlugin extends ActionPlugin<RestAction> {
  protected abstract override readonly definition: RestDefinition;

  protected async run(action: string, values: Values): Promise<NodeReturn> {
    const definition = this.definition;
    const spec = definition.actions[action]!;
    const isCustom = action === "customRequest";
    const method = isCustom ? values.requestMethod : spec.method;
    const base = this.fill(spec.baseUrl ?? definition.baseUrl, values).replace(/\/+$/, "");
    if (!/^https?:\/\//i.test(base)) throw new Error("The base URL must start with http:// or https://.");

    let path: string;
    if (isCustom) {
      path = values.requestPath;
      if (!path.startsWith("/") || /(^|\/)(\.|%2e){1,2}(\/|\?|#|$)/i.test(path)) {
        throw new Error('The request path must start with "/" and must not contain "." or ".." segments.');
      }
    } else {
      path = this.fill(spec.path, values, (value) => {
        if (value === "." || value === "..") throw new Error("Path values must not be '.' or '..'.");
        return encodeURIComponent(value);
      });
    }

    const url = new URL(base + path);
    for (const [key, template] of Object.entries(definition.authQuery ?? {})) {
      url.searchParams.set(key, this.fill(template, values));
    }
    for (const [key, field] of Object.entries(spec.query ?? {})) appendQuery(url, key, values[field]);

    const headers = await this.headers(values);
    const hasBody = !["GET", "HEAD"].includes(method);
    const extra = isCustom ? undefined : values.additionalFields;
    if (extra !== undefined && (typeof extra !== "object" || extra === null || Array.isArray(extra))) {
      throw new Error("Additional fields must be a JSON object.");
    }
    if (isCustom) {
      for (const [key, value] of Object.entries(values.requestQuery ?? {})) appendQuery(url, key, value);
    } else if (!hasBody) {
      for (const [key, value] of Object.entries(extra ?? {})) appendQuery(url, key, value);
    }

    const init: RequestInit = { method, headers };
    if (hasBody) {
      const body = isCustom ? values.requestBody : this.body(spec, values, extra);
      if (body !== undefined) {
        const encoded = await this.encode(body, spec, values);
        init.body = encoded.body;
        if (encoded.contentType) headers["Content-Type"] = encoded.contentType;
      }
    }

    const response = await fetch(url.toString(), init);
    const data = await this.parse(response);
    const failure = definition.failures?.find(({ path, equals }) => {
      const value = getPath(data, path);
      return equals === undefined ? Boolean(value) : value === equals;
    });
    if (!response.ok || failure) {
      const reason = failure && !failure.path.includes("success") ? getPath(data, failure.path) : undefined;
      return {
        ok: false,
        error: this.redact(
          typeof reason === "string" ? reason : errorMessage(data, response.status),
          values
        ),
        status: response.status,
      };
    }
    return { ok: true, data };
  }

  private fill(template: string, values: Values, encode = (value: string) => value): string {
    return template.replace(/\{(\w+)\}/g, (_match, field) => encode(String(values[field] ?? "")));
  }

  private async headers(values: Values): Promise<Record<string, string>> {
    const { headers = {}, basicAuth, token } = this.definition;
    const result: Record<string, string> = { Accept: "application/json, */*" };
    for (const [key, template] of Object.entries(headers)) {
      const missing = [...template.matchAll(/\{(\w+)\}/g)].some(([, field]) => values[field!] === undefined);
      if (!missing) result[key] = this.fill(template, values);
    }
    if (basicAuth) {
      const [user, password] = basicAuth.map((field) => values[field] ?? "");
      result.Authorization = `Basic ${toBase64(new TextEncoder().encode(`${user}:${password}`))}`;
    }
    if (token) {
      const body = Object.fromEntries(
        Object.entries(token.body)
          .map(([key, template]) => [key, this.fill(template, values)])
          .filter(([, value]) => value !== "")
      );
      const isForm = token.bodyType === "form";
      const response = await fetch(this.fill(token.url, values, (value) =>
        /^https?:\/\//.test(value) ? value.replace(/\/+$/, "") : encodeURIComponent(value)
      ), {
        method: "POST",
        headers: { "Content-Type": isForm ? "application/x-www-form-urlencoded" : "application/json" },
        body: isForm ? new URLSearchParams(body).toString() : JSON.stringify(body),
      });
      const data = await this.parse(response);
      const accessToken = getPath(data, token.path);
      if (!response.ok || !accessToken) {
        throw new Error(`Authentication failed: ${errorMessage(data, response.status)}`);
      }
      result[token.header] = token.prefix + accessToken;
    }
    return result;
  }

  private body(spec: RestAction, values: Values, extra: Values | undefined): unknown {
    if (!spec.body && !spec.constants && !extra) return undefined;
    let body: any = {};
    for (const [key, value] of Object.entries(spec.constants ?? {})) setPath(body, key, value);
    for (const [key, field] of Object.entries(spec.body ?? {})) {
      if (values[field] === undefined) continue;
      if (key === "*") {
        const value = values[field];
        body = Array.isArray(value) || typeof value !== "object" ? value : { ...body, ...value };
      }
      else setPath(body, key, values[field]);
    }
    if (Array.isArray(body) || typeof body !== "object") return body;
    body = { ...body, ...extra };
    return spec.bodyArray ? [body] : body;
  }

  private async encode(body: any, spec: RestAction, values: Values) {
    if (spec.bodyType === "form") {
      const form = new URLSearchParams();
      for (const [key, value] of Object.entries(body)) {
        form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
      }
      return { body: form.toString(), contentType: "application/x-www-form-urlencoded" };
    }
    if (spec.bodyType === "multipart") {
      const form = new FormData();
      for (const [key, value] of Object.entries(body)) {
        const field = spec.body?.[key];
        if (field && this.definition.fields[field]?.kind === "file") {
          const file = await loadFile(values[field]);
          form.append(key, new Blob([file.bytes as BlobPart], { type: file.mimeType }), file.fileName);
        } else {
          form.append(key, typeof value === "object" ? JSON.stringify(value) : String(value));
        }
      }
      return { body: form };
    }
    return { body: JSON.stringify(body), contentType: "application/json" };
  }

  /** JSON and text are returned as is; binary responses become { base64, mimeType, fileName }. */
  private async parse(response: Response): Promise<any> {
    const mimeType = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
    if (/^(audio|image|video)\/(?!svg)|pdf|zip|octet-stream|officedocument|msword/.test(mimeType)) {
      const disposition = response.headers.get("content-disposition") ?? "";
      const extension = (mimeType.split("/")[1] ?? "bin").replace(/[^a-z0-9]/gi, "");
      return {
        base64: toBase64(new Uint8Array(await response.arrayBuffer())),
        mimeType,
        fileName: /filename="?([^";]+)/i.exec(disposition)?.[1] ?? `file.${extension}`,
      };
    }
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
}
