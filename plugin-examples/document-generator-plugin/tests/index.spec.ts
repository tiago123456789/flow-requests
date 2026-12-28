import { describe, expect, it, jest } from "@jest/globals";
import DocumentGeneratorPlugin from "../src/index";

const run = (settings: any, state: any = {}) =>
  new DocumentGeneratorPlugin({ steps: {}, envData: {}, request: {}, ...state }).execute({ settings } as any);

describe("DocumentGeneratorPlugin", () => {
  it("fills in a template and keeps its braces out of flow expressions", async () => {
    expect(await run({ action: "render", template: "Hi {{name}}{{#if vip}} *{{/if}}", data: '{"name":"Ana","vip":true}' }))
      .toEqual({ ok: true, data: "Hi Ana *" });
  });

  it("evaluates flow expressions in the data", async () => {
    const state = { steps: { form: { output: { name: "Bia" } } } };
    expect(await run({ action: "render", template: "Hi {{name}}", data: '{"name":"{{this.state.steps.form.output.name}}"}' }, state))
      .toEqual({ ok: true, data: "Hi Bia" });
  });

  it("creates one document per item, or one for the whole list", async () => {
    expect(await run({ action: "render", template: "{{n}}", data: '[{"n":1},{"n":2}]' })).toEqual({ ok: true, data: ["1", "2"] });
    expect(await run({ action: "renderList", template: "{{#each items}}{{this}};{{/each}}", items: "[1,2]" })).toEqual({ ok: true, data: "1;2;" });
  });

  it("escapes HTML unless it is turned off", async () => {
    const settings = { action: "render", template: "{{v}}", data: '{"v":"<b>"}' };
    expect(await run(settings)).toEqual({ ok: true, data: "&lt;b&gt;" });
    expect(await run({ ...settings, escapeHtml: "false" })).toEqual({ ok: true, data: "<b>" });
  });

  it("has helpers", async () => {
    const template = '{{uppercase a}} {{default b "x"}} {{#if (eq a "hi")}}same{{/if}} {{formatNumber n}} {{formatDate d}}';
    expect(await run({ action: "render", template, data: '{"a":"hi","n":1234.5,"d":"2026-02-01"}' }))
      .toEqual({ ok: true, data: "HI x same 1,234.5 2/1/2026" });
  });

  it("downloads templates and reports errors", async () => {
    globalThis.fetch = jest.fn<any>().mockResolvedValueOnce({ ok: true, text: async () => "Hi {{name}}" }).mockResolvedValueOnce({ ok: false, status: 404 }) as any;
    const settings = { action: "renderFromUrl", templateUrl: "https://example.com/t.html", data: '{"name":"Ana"}' };
    expect(await run(settings)).toEqual({ ok: true, data: "Hi Ana" });
    expect(await run(settings)).toMatchObject({ ok: false, status: 404 });
    expect(await run({ action: "render", template: "{{#if}" })).toMatchObject({ ok: false });
    await expect(run({ action: "render" })).rejects.toThrow("is required");
  });
});
