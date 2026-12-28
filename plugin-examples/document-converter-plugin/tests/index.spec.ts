import { describe, expect, it } from "@jest/globals";
import DocumentConverterPlugin from "../src/index";

const libraries: Record<string, any> = {
  mammoth: { convertToHtml: async () => ({ value: "<h1>Hi</h1>" }), extractRawText: async () => ({ value: "Hi\n\n" }) },
  xlsx: { default: async (_: any, options: any) => [["name", ""], [options.sheet ?? "first", new Date(0)]] },
  office: { parseOfficeAsync: async () => "slides" },
  pdf: { extractText: async () => ({ text: ["one", "two"] }) },
  csv: { parse: (text: string) => ({ data: text.trim().split("\n").map((line) => line.split(",")) }) },
  xml: { XMLParser: class { parse() { return { a: 1 }; } } },
  markdown: { NodeHtmlMarkdown: { translate: () => "# Hi [link](https://x.y)" } },
};
class TestPlugin extends DocumentConverterPlugin { protected override async library(name: string) { return libraries[name]; } }
const file = (content: string, mime: string) => `data:${mime};base64,${Buffer.from(content, "latin1").toString("base64")}`;
const run = (settings: any): Promise<any> => new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);
const convert = async (action: string, content: string, mime = "application/octet-stream", more = {}) => (await run({ action, file: file(content, mime), ...more })).data;

describe("DocumentConverterPlugin", () => {
  it("detects the type from the content", async () => {
    expect(await convert("toText", "%PDF-1.7")).toMatchObject({ fileType: "pdf", content: "one\n\ntwo" });
    expect(await convert("toMarkdown", "PK..word/document.xml")).toMatchObject({ fileType: "docx", content: "# Hi [link](https://x.y)" });
    expect(await convert("toText", "PK..word/document.xml")).toMatchObject({ content: "Hi" });
    expect(await convert("toText", "PK..ppt/presentation.xml")).toMatchObject({ fileType: "pptx", content: "slides" });
  });

  it("converts tables", async () => {
    expect(await convert("toMarkdown", "a,b\n1,x|y", "text/csv")).toMatchObject({ content: "| a | b |\n| --- | --- |\n| 1 | x\\|y |" });
    expect(await convert("toText", "a,b\n1,2", "text/csv")).toMatchObject({ content: "a\tb\n1\t2" });
    expect(await convert("toJson", "a,b\n1,2", "text/csv")).toMatchObject({ content: [{ a: "1", b: "2" }] });
    expect(await convert("toJson", "a,b\n1,2", "text/csv", { headerRow: "false" })).toMatchObject({ content: [["a", "b"], ["1", "2"]] });
    expect(await convert("toJson", "PK..xl/workbook.xml", undefined, { sheet: "Q1" })).toMatchObject({ content: [{ name: "Q1", column2: new Date(0) }] });
  });

  it("converts HTML, XML, JSON and text", async () => {
    expect(await convert("toText", "<h1>Hi</h1>", "text/html")).toMatchObject({ content: "Hi link" });
    expect(await convert("toJson", "<a>1</a>", "text/xml")).toMatchObject({ content: { a: 1 } });
    expect(await convert("toJson", '{"a":1}', "application/json")).toMatchObject({ content: { a: 1 } });
    expect(await convert("toText", "caf\xe9 long", "text/plain", { maxLength: "4" })).toMatchObject({ content: "café" });
  });

  it("explains files it cannot convert", async () => {
    expect(await run({ action: "toText", file: file("\xd0\xcf", "application/msword") })).toMatchObject({ ok: false, error: expect.stringContaining("Old Office files") });
    expect(await run({ action: "toText", file: file("?", "application/x-unknown") })).toMatchObject({ ok: false });
    expect(await run({ action: "toJson", file: file("%PDF-1", "application/pdf") })).toMatchObject({ ok: false, error: expect.stringContaining("cannot be converted to JSON") });
    await expect(run({ action: "toText" })).rejects.toThrow("is required");
  });
});
