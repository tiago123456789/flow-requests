import { beforeEach, describe, expect, it } from "@jest/globals";
import TesseractOcrPlugin from "../src/index";

const calls: any[] = [];
let failure: any;
const word = (text: string, confidence: number) => ({ text, confidence, bbox: { x0: 0, y0: 0, x1: 1, y1: 1 }, symbols: [] });
const blocks = [{ paragraphs: [{ text: "Hi you", confidence: 80, bbox: {}, lines: [{ words: [word("Hi", 95), word("you", 40)] }] }] }];
class TestPlugin extends TesseractOcrPlugin {
  protected override async library() {
    return {
      createWorker: async (...args: any[]) => {
        calls.push(["create", ...args.slice(0, 2)]);
        return {
          setParameters: async (value: any) => { calls.push(["parameters", value]); },
          recognize: async (...input: any[]) => { calls.push(["recognize", ...input]); if (failure) throw failure; return { data: { text: "Hi you\n", confidence: 90, blocks } }; },
          terminate: async () => { calls.push(["terminate"]); },
        };
      },
    };
  }
}
const run = (settings: any) =>
  new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings: { image: "data:image/png;base64,aGk=", ...settings } } as any);

describe("TesseractOcrPlugin", () => {
  beforeEach(() => { calls.length = 0; failure = undefined; });

  it("reads text", async () => {
    expect(await run({ action: "readText", language: "por", whitelist: "0123", area: '{"left":1,"top":2,"width":3,"height":4}' }))
      .toEqual({ ok: true, data: { text: "Hi you", confidence: 90 } });
    expect(calls[0]).toEqual(["create", "por", 1]);
    expect(calls[1][1]).toEqual({ tessedit_pageseg_mode: "3", tessedit_char_whitelist: "0123" });
    expect(calls[2][2]).toEqual({ rectangle: { left: 1, top: 2, width: 3, height: 4 } });
    expect(calls.at(-1)).toEqual(["terminate"]);
  });

  it("returns words above the minimum confidence", async () => {
    const result: any = await run({ action: "findBoxes", minConfidence: "50" });
    expect(result.data.items).toEqual([{ text: "Hi", confidence: 95, bbox: { x0: 0, y0: 0, x1: 1, y1: 1 } }]);
  });

  it("returns larger parts", async () => {
    const result: any = await run({ action: "findBoxes", granularity: "paragraphs" });
    expect(result.data.items.map((item: any) => item.text)).toEqual(["Hi you"]);
  });

  it("stops the worker after an error, and requires an image", async () => {
    failure = "bad image";
    expect(await run({ action: "readText" })).toEqual({ ok: false, error: "bad image" });
    expect(calls.at(-1)).toEqual(["terminate"]);
    await expect(run({ action: "readText", image: "" })).rejects.toThrow("is required");
  });
});
