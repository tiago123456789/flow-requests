import { beforeEach, describe, expect, it } from "@jest/globals";
import EditImagePlugin from "../src/index";

const calls: any[] = [];
class FakeImage {
  mime = "image/png";
  bitmap: { data: Uint8Array };
  constructor(readonly width: number, readonly height: number, pixels = [255, 0, 0, 255, 0, 0, 0, 255]) { this.bitmap = { data: Uint8Array.from(pixels) }; }
  async getBuffer(...args: any[]) { calls.push(["getBuffer", ...args]); return Uint8Array.from([104, 105]); }
}
for (const name of ["resize", "cover", "scaleToFit", "crop", "rotate", "blur", "print", "composite"]) {
  (FakeImage.prototype as any)[name] = function (...args: any[]) { calls.push([name, ...args]); return this; };
}
let last: FakeImage;
class Jimp extends FakeImage {
  constructor({ width, height, color }: any) { super(width, height); calls.push(["new", color]); }
  static async read() { last = new FakeImage(100, 50); return last; }
}
class TestPlugin extends EditImagePlugin {
  protected override async library() { return { jimp: { Jimp, loadFont: async (path: string) => path }, fonts: { SANS_16_WHITE: "/fonts/16.fnt" } }; }
}
const run = (settings: any): Promise<any> =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { image: "data:image/png;base64,aGk=", ...settings } } as any);
const named = (name: string) => calls.filter(([call]) => call === name).map(([, ...args]) => args);

describe("EditImagePlugin", () => {
  beforeEach(() => { calls.length = 0; });

  it("returns image information", async () => {
    expect(await run({ action: "information" })).toEqual({ ok: true, data: { width: 100, height: 50, mimeType: "image/png", size: 2 } });
  });

  it("resizes with every fit", async () => {
    expect(await run({ action: "resize", width: "10", outputFormat: "jpeg", quality: "70" }))
      .toEqual({ ok: true, data: { base64: "aGk=", mimeType: "image/jpeg", fileName: "image.jpeg", width: 100, height: 50 } });
    expect(named("resize")).toEqual([[{ w: 10 }]]);
    expect(named("getBuffer")).toEqual([["image/jpeg", { quality: 70 }]]);
    await run({ action: "resize", width: "10", height: "20" });
    await run({ action: "resize", width: "10", height: "20", fit: "cover" });
    expect([named("scaleToFit"), named("cover")]).toEqual([[[{ w: 10, h: 20 }]], [[{ w: 10, h: 20 }]]]);
    expect(await run({ action: "resize" })).toMatchObject({ ok: false });
  });

  it("crops inside the image only", async () => {
    expect(await run({ action: "crop", width: "50", height: "50", x: "10" })).toMatchObject({ ok: true });
    expect(await run({ action: "crop", width: "200", height: "50" })).toMatchObject({ ok: false });
  });

  it("rotates, blurs, writes, draws and adds images and borders", async () => {
    await run({ action: "rotate", degrees: "45" });
    await run({ action: "blur" });
    await run({ action: "text", caption: "Hi", fontSize: "16", textColor: "white", x: "5" });
    await run({ action: "drawRectangle", width: "5", height: "5", color: "#f00", x: "1", y: "2" });
    await run({ action: "composite", overlay: "data:image/png;base64,aGk=", opacity: "0.5" });
    expect([named("rotate"), named("blur")]).toEqual([[[45]], [[5]]]);
    expect(named("print")).toEqual([[{ font: "file:///fonts/16.fnt", x: 5, y: 0, text: "Hi" }]]);
    expect(named("new")).toEqual([[0xff0000ff]]);
    expect(named("composite").map((args) => args.slice(1))).toEqual([[1, 2], [0, 0, { opacitySource: 0.5 }]]);
    expect(await run({ action: "border", borderSize: "10" })).toMatchObject({ data: { width: 120, height: 70 } });
  });

  it("makes a color transparent", async () => {
    await run({ action: "transparent", color: "#ff0000" });
    expect([...last.bitmap.data]).toEqual([255, 0, 0, 0, 0, 0, 0, 255]);
  });

  it("creates images and runs several steps", async () => {
    expect(await run({ action: "create", image: "", width: "20", height: "10" })).toMatchObject({ data: { width: 20, height: 10 } });
    await run({ action: "multiStep", operations: '[{"action":"resize","width":30},{"action":"blur"}]' });
    expect([named("resize"), named("blur")]).toEqual([[[{ w: 30 }]], [[5]]]);
    expect(await run({ action: "multiStep", operations: '[{"action":"nope"}]' })).toEqual({ ok: false, error: 'Unknown step "nope".' });
  });

  it("rejects wrong colors and a missing image", async () => {
    expect(await run({ action: "border", color: "red" })).toMatchObject({ ok: false });
    await expect(run({ action: "blur", image: "" })).rejects.toThrow("is required");
  });
});
