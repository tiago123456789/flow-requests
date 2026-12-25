import { describe, expect, it } from "@jest/globals";
import ToonPlugin from "../src/index";

const calls: any[] = [];
class TestPlugin extends ToonPlugin {
  protected override async library() {
    return {
      encode: (value: any, options: any) => { calls.push([value, options]); return "a: 1"; },
      decode: (value: any, options: any) => { calls.push([value, options]); if (value === "bad") throw new Error("Invalid TOON"); return { a: 1 }; },
    };
  }
}
const run = (settings: any): Promise<any> => new TestPlugin({ steps: {}, envData: {}, request: {} }).execute({ settings } as any);

describe("ToonPlugin", () => {
  it("converts JSON to TOON", async () => {
    expect(await run({ action: "jsonToToon", json: '{"a":1}', delimiter: "tab" })).toEqual({ ok: true, data: { toon: "a: 1", jsonLength: 7, toonLength: 4 } });
    expect(calls.at(-1)).toEqual([{ a: 1 }, { delimiter: "\t", indent: 2, keyFolding: "off" }]);
  });

  it("converts TOON to JSON", async () => {
    expect(await run({ action: "toonToJson", toon: "a: 1\n  b: 2", strict: "false" })).toEqual({ ok: true, data: { a: 1 } });
    expect(calls.at(-1)).toEqual(["a: 1\n  b: 2", { indent: 2, strict: false, expandPaths: "off" }]);
  });

  it("reports invalid input", async () => {
    expect(await run({ action: "toonToJson", toon: "bad" })).toEqual({ ok: false, error: "Invalid TOON" });
    await expect(run({ action: "jsonToToon", json: "{" })).rejects.toThrow("valid JSON");
  });
});
