import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import PdfCoPlugin from "../src/index";

const connection: Record<string, string> = {
  apiKey: "apiKey value",
};
const expectedHeaders: Record<string, string> = {
  "x-api-key": "apiKey value",
};
const tokenResponse: unknown = null;
const failureResponse: unknown = {
  message: "rejected",
  error: true,
};
const secretSetting: string = "apiKey";
const hasCustomRequest: boolean = true;
const baseUrl = "https://api.pdf.co";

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
    action: "convertFromPdf",
    settings: {
      outputType: "text",
      url: "url value",
      pages: "pages value",
      inline: "true",
      pdfPassword: "pdfPassword value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/convert/to/text",
    body: {
      url: "url value",
      pages: "pages value",
      inline: true,
      password: "pdfPassword value",
      async: true,
    },
  },
  {
    action: "htmlToPdf",
    settings: {
      html: "html value",
      paperSize: "paperSize value",
      orientation: "Portrait",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/convert/from/html",
    body: {
      html: "html value",
      paperSize: "paperSize value",
      orientation: "Portrait",
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "webPageToPdf",
    settings: {
      webPageUrl: "webPageUrl value",
      paperSize: "paperSize value",
      orientation: "Portrait",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/convert/from/url",
    body: {
      url: "webPageUrl value",
      paperSize: "paperSize value",
      orientation: "Portrait",
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "documentToPdf",
    settings: { url: "url value", fileName: "fileName value", background: "true" },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/convert/from/doc",
    body: { url: "url value", name: "fileName value", async: true },
  },
  {
    action: "mergePdfs",
    settings: { urls: "urls value", fileName: "fileName value", background: "true" },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/merge",
    body: { url: "urls value", name: "fileName value", async: true },
  },
  {
    action: "splitPdf",
    settings: {
      url: "url value",
      splitPages: "splitPages value",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/split",
    body: { url: "url value", pages: "splitPages value", name: "fileName value", async: true },
  },
  {
    action: "compressPdf",
    settings: { url: "url value", fileName: "fileName value", background: "true" },
    method: "POST",
    url: "https://api.pdf.co/v2/pdf/compress",
    body: { url: "url value", name: "fileName value", async: true },
  },
  {
    action: "deletePages",
    settings: {
      url: "url value",
      pages: "pages value",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/edit/delete-pages",
    body: { url: "url value", pages: "pages value", name: "fileName value", async: true },
  },
  {
    action: "addText",
    settings: {
      url: "url value",
      annotations: "{\"k\":\"v\"}",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/edit/add",
    body: {
      url: "url value",
      annotations: { k: "v" },
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "fillForm",
    settings: {
      url: "url value",
      formFields: "{\"k\":\"v\"}",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/edit/add",
    body: {
      url: "url value",
      fields: { k: "v" },
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "replaceText",
    settings: {
      url: "url value",
      searchStrings: "a, b",
      replaceStrings: "a, b",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/edit/replace-text",
    body: {
      url: "url value",
      searchStrings: ["a", "b"],
      replaceStrings: ["a", "b"],
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "protectPdf",
    settings: {
      url: "url value",
      ownerPassword: "ownerPassword value",
      userPassword: "userPassword value",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/security/add",
    body: {
      url: "url value",
      ownerPassword: "ownerPassword value",
      userPassword: "userPassword value",
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "unlockPdf",
    settings: {
      url: "url value",
      pdfPassword: "pdfPassword value",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/security/remove",
    body: {
      url: "url value",
      password: "pdfPassword value",
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "makeSearchable",
    settings: {
      url: "url value",
      ocrLanguage: "ocrLanguage value",
      pages: "pages value",
      fileName: "fileName value",
      background: "true",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/makesearchable",
    body: {
      url: "url value",
      lang: "ocrLanguage value",
      pages: "pages value",
      name: "fileName value",
      async: true,
    },
  },
  {
    action: "parseInvoice",
    settings: { url: "url value", background: "true" },
    method: "POST",
    url: "https://api.pdf.co/v1/ai-invoice-parser",
    body: { url: "url value", async: true },
  },
  {
    action: "getInfo",
    settings: { url: "url value", pdfPassword: "pdfPassword value" },
    method: "POST",
    url: "https://api.pdf.co/v1/pdf/info",
    body: { url: "url value", password: "pdfPassword value" },
  },
  {
    action: "createBarcode",
    settings: {
      barcodeValue: "barcodeValue value",
      barcodeType: "barcodeType value",
      fileName: "fileName value",
    },
    method: "POST",
    url: "https://api.pdf.co/v1/barcode/generate",
    body: { value: "barcodeValue value", type: "barcodeType value", name: "fileName value" },
  },
  {
    action: "readBarcodes",
    settings: { url: "url value", barcodeTypes: "barcodeTypes value", pages: "pages value" },
    method: "POST",
    url: "https://api.pdf.co/v1/barcode/read/from/url",
    body: { url: "url value", types: "barcodeTypes value", pages: "pages value" },
  },
  {
    action: "getJob",
    settings: { jobid: "jobid value" },
    method: "POST",
    url: "https://api.pdf.co/v1/job/check",
    body: { jobid: "jobid value" },
  },
  {
    action: "getBalance",
    settings: {},
    method: "GET",
    url: "https://api.pdf.co/v1/account/credit/balance",
  },
];

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

const plugin = () => new PdfCoPlugin({ steps: {}, envData: {}, request: {} });
const run = (settings: Record<string, unknown>) => plugin().execute({ settings } as any);

describe("PdfCoPlugin", () => {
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
    expect(name).toBe("PdfCoPlugin");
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
