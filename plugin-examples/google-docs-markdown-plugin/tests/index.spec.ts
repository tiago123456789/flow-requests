import { beforeEach, describe, expect, it } from "@jest/globals";
import GoogleDocsMarkdownPlugin from "../src/index";

let calls: { url: string; init: any }[] = [];
let answers: Response[] = [];
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
const run = (settings: any): Promise<any> =>
  new GoogleDocsMarkdownPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { accessToken: "secret-token", ...settings } } as any);

describe("GoogleDocsMarkdownPlugin", () => {
  beforeEach(() => {
    calls = [];
    answers = [];
    globalThis.fetch = (async (url: string, init: any) => { calls.push({ url, init }); return answers.shift()!; }) as any;
  });

  it("creates a document from Markdown", async () => {
    answers = [json({ id: "d1", name: "Report", webViewLink: "https://docs/d1" })];
    expect(await run({ action: "createDocument", documentTitle: "Report", markdown: "# Hi", folderId: "f1" })).toEqual({ ok: true, data: { id: "d1", name: "Report", url: "https://docs/d1" } });
    const { url, init } = calls[0]!;
    expect(url).toContain("uploadType=multipart");
    expect(init.headers.Authorization).toBe("Bearer secret-token");
    const boundary = init.headers["Content-Type"].split("boundary=")[1];
    expect(init.body.split(`--${boundary}`)).toHaveLength(4);
    expect(init.body).toContain('"parents":["f1"]');
    expect(init.body).toContain("text/markdown; charset=UTF-8\r\n\r\n# Hi\r\n");
  });

  it("replaces, appends and fills in templates", async () => {
    answers = [json({ id: "d1" }), json({}), json({ id: "d2", name: "Copy" }), json({})];
    await run({ action: "replaceDocument", documentId: "d1", markdown: "new" });
    expect(calls[0]).toMatchObject({ init: { method: "PATCH", body: "new" } });
    await run({ action: "appendText", documentId: "d1", appendedText: "end" });
    expect(JSON.parse(calls[1]!.init.body).requests[0].insertText.text).toBe("end");
    expect(await run({ action: "createFromTemplate", templateDocumentId: "t1", documentTitle: "Copy", replacements: '{"[[name]]":"Ana"}' })).toMatchObject({ data: { id: "d2" } });
    expect(calls[2]!.url).toContain("/files/t1/copy");
    expect(calls[3]!.url).toContain("/documents/d2:batchUpdate");
    expect(JSON.parse(calls[3]!.init.body).requests[0].replaceAllText).toEqual({ containsText: { text: "[[name]]", matchCase: true }, replaceText: "Ana" });
  });

  it("exports a document", async () => {
    answers = [new Response("hi")];
    expect(await run({ action: "exportDocument", documentId: "d1" })).toEqual({ ok: true, data: { base64: "aGk=", mimeType: "application/pdf", fileName: "document.pdf" } });
  });

  it("renews the access with a refresh token", async () => {
    answers = [json({ access_token: "new-token" }), json({ user: {} })];
    expect(await run({ action: "testConnection", accessToken: "", clientId: "id", clientSecret: "shhh", refreshToken: "refresh" })).toMatchObject({ ok: true });
    expect(calls[1]!.init.headers.Authorization).toBe("Bearer new-token");
  });

  it("reports errors without credentials", async () => {
    answers = [json({ error: { message: "bad secret-token" } }, 401)];
    expect(await run({ action: "testConnection" })).toEqual({ ok: false, error: "Google answered with status 401: bad ***" });
    expect(await run({ action: "testConnection", accessToken: "" })).toMatchObject({ ok: false });
    await expect(run({ action: "createDocument" })).rejects.toThrow("is required");
  });
});
