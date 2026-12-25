import { describe, expect, it } from "@jest/globals";
import TextManipulationPlugin from "../src/index";

const state = { steps: { previous: { output: { data: "Olá Mundo" } } }, envData: {}, request: {} };
const run = async (action: string, settings: Record<string, unknown>) =>
  new TextManipulationPlugin(state).execute({ settings: { ...settings, action } } as any);

describe("TextManipulationPlugin", () => {
  it.each([
    ["changeCase", { input: "hello bigWorld", letterCase: "snake" }, "hello_big_world"],
    ["changeCase", { input: "hello big-world", letterCase: "camel" }, "helloBigWorld"],
    ["changeCase", { input: "HI THERE. ok", letterCase: "sentence" }, "Hi there. Ok"],
    ["changeCase", { input: "olá mundo", letterCase: "title" }, "Olá Mundo"],
    ["trim", { input: "  a b  " }, "a b"],
    ["trim", { input: "--a-b--", characters: "-", trimSide: "start" }, "a-b--"],
    ["replace", { input: "a.b.c", find: ".", replacement: "$&" }, "a$&b$&c"],
    ["replace", { input: "a1b22", find: "\\d+", replacement: "#", useRegex: "true" }, "a#b#"],
    ["replace", { input: "abc", find: "b" }, "ac"],
    ["extract", { input: "id=1 id=2", find: "id=(\\d)" }, ["1", "2"]],
    ["substring", { input: "abcdef", start: "-3", end: "-1" }, "de"],
    ["split", { input: "a\nb", separator: "\\n" }, ["a", "b"]],
    ["join", { items: '["a","b"]', separator: "-" }, "a-b"],
    ["pad", { input: "7", targetLength: "3", padText: "0" }, "007"],
    ["repeat", { input: "ab", count: "2", separator: "-" }, "ab-ab"],
    ["encode", { input: "olá", codec: "base64" }, "b2zDoQ=="],
    ["decode", { input: "b2zDoQ==", codec: "base64" }, "olá"],
    ["encode", { input: "a&b c", codec: "url" }, "a%26b%20c"],
    ["decode", { input: "&lt;b&gt; &#233; &#xe9; &foo;", codec: "html" }, "<b> é é &foo;"],
    ["normalize", { input: "e\u0301" }, "é"],
    ["removeAccents", { input: "ação" }, "acao"],
    ["stripHtml", { input: "<p>Hi <b>you</b></p><script>x()</script>" }, "Hi you"],
    ["slugify", { input: " Olá, Mundo! " }, "ola-mundo"],
    ["count", { input: "a b\nc" }, { characters: 5, words: 3, lines: 2 }],
  ])("%s %j", async (action, settings, expected) => {
    expect(await run(action, settings)).toEqual({ ok: true, data: expected });
  });

  it("resolves expressions from earlier steps", async () => {
    const result = await run("slugify", { input: "{{this.state.steps.previous.output.data}}" });
    expect(result.data).toBe("ola-mundo");
  });

  it("validates settings and reports bad patterns", async () => {
    await expect(run("trim", {})).rejects.toThrow(/"Input" is required/);
    await expect(run("changeCase", { input: "a", letterCase: "odd" })).rejects.toThrow(/one of/);
    expect((await run("extract", { input: "a", find: "(" })).ok).toBe(false);
  });
});
