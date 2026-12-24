import { compileCanvas } from "./compile-canvas.util.ts";

function assertJsonEqual(actual: unknown, expected: unknown, message: string) {
  const [a, e] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== e) throw new Error(`${message}: expected ${e}, got ${a}`);
}

function assertThrows(fn: () => unknown, text: string) {
  try {
    fn();
  } catch (error) {
    if ((error as Error).message.includes(text)) return;
    throw error;
  }
  throw new Error(`expected an error containing "${text}"`);
}

const node = (id: string, type: string, data = {}) => ({
  id,
  type,
  data: { name: `${type}_${id}`, ...data },
});
const edge = (source: string, target: string, pathCondition?: string) => ({
  source,
  target,
  ...(pathCondition ? { parentId: source, pathCondition } : {}),
});
const names = (steps: any[]) => steps.map((step) => step.name);

const start = node("1", "start");
const loop = node("2", "loop", { source: "[1, 2]" });
const api = node("3", "api", {
  endpoint: "https://example.com",
  method: "POST",
  headers: [{ key: "a", value: "b" }],
  body: [{ key: "c", value: "{{1}}" }],
});
const loopEdges = [edge("1", "2"), edge("2", "3", "loop")];

Deno.test("loop children are nested and the canvas is not mutated", () => {
  const canvas = { nodes: [start, loop, api], edges: loopEdges };
  const before = JSON.stringify(canvas);
  const steps = compileCanvas(canvas);
  assertJsonEqual(names(steps), ["start_1", "loop_2"], "top level");
  assertJsonEqual(steps[1].setting, {
    source: "[1, 2]",
    nodes: [{
      type: "api",
      name: "api_3",
      setting: {
        method: "POST",
        url: "https://example.com",
        headers: [{ key: "a", value: "b" }],
        body: [{ key: "c", value: "{{1}}" }],
      },
      input: {},
      output: {},
    }],
  }, "loop setting");
  assertJsonEqual(JSON.stringify(canvas), before, "canvas mutated");
});

Deno.test("a child listed before its loop only runs inside it", () => {
  const steps = compileCanvas({ nodes: [start, api, loop], edges: loopEdges });
  assertJsonEqual(names(steps), ["start_1", "loop_2"], "top level");
  assertJsonEqual(names(steps[1].setting.nodes), ["api_3"], "loop nodes");
});

Deno.test("condition children go to their branch", () => {
  const [step] = compileCanvas({
    nodes: [
      node("2", "condition", {
        condition: { left: "this.state.x", operator: "==", right: "1" },
      }),
      api,
      { ...api, id: "4", data: { ...api.data, name: "other" } },
    ],
    edges: [edge("2", "3", "true"), edge("2", "4", "false")],
  });
  assertJsonEqual(step.setting.condition, {
    left: { type: "expression", value: "this.state.x" },
    right: { type: "raw", value: "1" },
    operator: "==",
  }, "condition");
  assertJsonEqual(names(step.setting.success), ["api_3"], "success");
  assertJsonEqual(names(step.setting.fail), ["other"], "fail");
});

Deno.test("plugin nodes keep their settings and get a name when missing", () => {
  const [step] = compileCanvas({
    nodes: [{ id: "1", type: "CodeNode", data: { code: "x", isCustomNode: true } }],
    edges: [],
  });
  assertJsonEqual(step.name, "trigger_codenode_1", "name");
  assertJsonEqual(
    step.setting,
    { code: "x", name: "trigger_codenode_1" },
    "setting",
  );
});

Deno.test("invalid branches are rejected", () => {
  assertThrows(
    () => compileCanvas({ nodes: [loop], edges: [edge("2", "9", "loop")] }),
    "does not exist",
  );
  assertThrows(
    () => compileCanvas({ nodes: [loop], edges: [edge("2", "2", "loop")] }),
    "nested inside itself",
  );
});
