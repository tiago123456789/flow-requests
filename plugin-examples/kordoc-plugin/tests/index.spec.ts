import { describe, expect, it } from "@jest/globals";
import KorDocPlugin from "../src/index";

let result: any;
let input: any;
class TestPlugin extends KorDocPlugin { protected override async library() { return { parse: async (value: any) => { input = value; return result; } }; } }
const run = (settings: any): Promise<any> => new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { file: "data:application/x-hwp;base64,aGk=", ...settings } } as any);

describe("KorDocPlugin", () => {
  it("returns Markdown or blocks", async () => {
    result = { success: true, fileType: "hwpx", markdown: "# 제목", blocks: [{ type: "heading" }], metadata: { title: "제목" } };
    expect(await run({ action: "toMarkdown" })).toEqual({ ok: true, data: { fileType: "hwpx", metadata: { title: "제목" }, markdown: "# 제목" } });
    expect(input.byteLength).toBe(2);
    expect(await run({ action: "toBlocks" })).toEqual({ ok: true, data: { fileType: "hwpx", metadata: { title: "제목" }, blocks: [{ type: "heading" }] } });
  });

  it("reports documents it cannot read", async () => {
    result = { success: false, error: "Unsupported format" };
    expect(await run({ action: "toMarkdown" })).toEqual({ ok: false, error: "Unsupported format" });
    await expect(run({ action: "toMarkdown", file: "" })).rejects.toThrow("is required");
  });
});
