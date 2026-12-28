import { beforeEach, describe, expect, it } from "@jest/globals";
import PdfKitPlugin from "../src/index";

const calls: any[] = [];
class FakeDocument {
  private handlers: Record<string, (value?: any) => void> = {};
  page = { width: 200, height: 100 };
  on(event: string, handler: any) { this.handlers[event] = handler; return this; }
  addPage(options: any) { calls.push(["addPage", options]); this.handlers.pageAdded!(); return this; }
  openImage(bytes: Uint8Array) { if (bytes[0] !== 104) throw new Error("Unknown image format."); return { width: 60, height: 40 }; }
  image(...args: any[]) { calls.push(["image", ...args]); return this; }
  font(name: string) { calls.push(["font", name]); return this; }
  fontSize(size: number) { calls.push(["fontSize", size]); return this; }
  text(text: string) { calls.push(["text", text]); return this; }
  moveDown() { return this; }
  end() { this.handlers.data!(Uint8Array.from([104])); this.handlers.data!(Uint8Array.from([105])); this.handlers.end!(); }
}
class TestPlugin extends PdfKitPlugin { protected override async library() { return FakeDocument; } }
const run = (settings: any): Promise<any> => new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);
const image = "data:image/png;base64,aGk=";

describe("PdfKitPlugin", () => {
  beforeEach(() => { calls.length = 0; });

  it("creates one page per image", async () => {
    expect(await run({ action: "imagesToPdf", images: JSON.stringify([image, image]), margin: "10" }))
      .toEqual({ ok: true, data: { base64: "aGk=", mimeType: "application/pdf", fileName: "document.pdf", pages: 2 } });
    expect(calls[0]).toEqual(["addPage", { size: [80, 60], margin: 0 }]);
    expect(calls[1]!.slice(2)).toEqual([10, 10, { fit: [180, 80], align: "center", valign: "center" }]);
  });

  it("creates a PDF from text", async () => {
    expect(await run({ action: "textToPdf", text: "Body", heading: "Title", fontSize: "10" })).toMatchObject({ ok: true, data: { pages: 1 } });
    expect(calls).toEqual([["addPage", { size: "A4", margin: 50 }], ["font", "Helvetica-Bold"], ["fontSize", 16], ["text", "Title"], ["font", "Helvetica"], ["fontSize", 10], ["text", "Body"]]);
  });

  it("rejects wrong images", async () => {
    expect(await run({ action: "imagesToPdf", images: "[]" })).toMatchObject({ ok: false });
    expect(await run({ action: "imagesToPdf", images: '["data:text/plain;base64,YQ=="]' })).toEqual({ ok: false, error: "file.plain is not a PNG or JPEG image." });
    await expect(run({ action: "textToPdf" })).rejects.toThrow("is required");
  });
});
