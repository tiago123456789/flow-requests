// Run with: npx tsx --test utils/rebuild-canvas.util.test.ts
import assert from "node:assert/strict";
import test from "node:test";
import { compileCanvas, rebuildCanvas } from "@/utils/rebuild-canvas.util";

const step = (type: string, name: string, setting?: any) => ({
  type,
  name,
  ...(setting ? { setting } : {}),
  input: {},
  output: {},
});
const start = step("start", "trigger_start_1");
const api = (name: string) =>
  step("api", name, {
    method: "GET",
    url: `https://example.com/${name}`,
    headers: [{ key: "a", value: "b" }],
    body: [{}],
  });
const condition = (name: string, success: any[], fail: any[]) =>
  step("condition", name, {
    condition: {
      left: { type: "raw", value: "{{this.state.steps.get_users.output.ok}}" },
      right: { type: "raw", value: "1" },
      operator: "==",
    },
    success,
    fail,
  });
const loop = (name: string, nodes: any[]) =>
  step("loop", name, { source: "[1,2]", nodes });

function assertRoundTrip(steps: any[]) {
  const canvas = rebuildCanvas(steps);
  assert.ok(canvas, "canvas should be rebuilt");
  const ids = canvas.nodes.map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(compileCanvas(structuredClone(canvas)), steps);
  return canvas;
}

test("linear flow keeps custom step names", () => {
  const canvas = assertRoundTrip([start, api("get_users"), api("send_users")]);
  assert.equal(canvas.edges.length, 2);
});

test("condition with both branches", () => {
  const canvas = assertRoundTrip([
    start,
    condition("check", [api("ok_1"), api("ok_2")], [api("ko_1")]),
  ]);
  assert.deepEqual(
    canvas.edges.map((edge) => edge.sourceHandle),
    [null, "true", null, "false"],
  );
});

test("loop followed by a step", () => {
  const canvas = assertRoundTrip([start, loop("each", [api("in")]), api("after")]);
  assert.equal(canvas.edges.at(-1)?.sourceHandle, "done");
});

test("loop and steps after it inside a branch", () => {
  assertRoundTrip([
    start,
    condition("check", [loop("each", [api("in")]), api("after")], []),
  ]);
});

test("steps after a condition are preserved, nested or not", () => {
  assertRoundTrip([
    start,
    condition("outer", [condition("inner", [api("a")], []), api("b")], []),
    api("c"),
  ]);
});

test("UTF-8 code", () => {
  const code = "function node() { return 'olá ✅' }";
  const canvas = assertRoundTrip([
    start,
    step("code", "greet", {
      code: Buffer.from(code).toString("base64"),
      params: null,
    }),
  ]);
  assert.equal(canvas.nodes[1].data.code, code);
});

test("plugin steps keep settings and name, also inside a loop", () => {
  const plugin = step("TelegramNode", "notify_me", { chatId: "1", properties: [] });
  const steps = [start, plugin, loop("each", [{ ...plugin, name: "notify_each" }])];
  const canvas = rebuildCanvas(steps);
  assert.ok(canvas);
  const compiled = compileCanvas(structuredClone(canvas));
  assert.equal(compiled[1].name, "notify_me");
  assert.equal(compiled[1].setting.chatId, "1");
  assert.equal(compiled[2].setting.nodes[0].name, "notify_each");
});

test("empty flow opens with a start step", () => {
  assert.equal(rebuildCanvas([])?.nodes[0].type, "start");
});

test("flows that cannot be converted are rejected", () => {
  assert.equal(rebuildCanvas([step("code", "bad", { code: "%%%" })]), null);
  assert.equal(rebuildCanvas([step("api", undefined as any), null as any]), null);
});
