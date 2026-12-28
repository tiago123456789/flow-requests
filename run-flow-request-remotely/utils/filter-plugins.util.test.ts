import { filterPluginsUsedByFlow } from "./filter-plugins.util.ts";

function assertJsonEqual(actual: unknown, expected: unknown, message: string) {
  const [a, e] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== e) throw new Error(`${message}: expected ${e}, got ${a}`);
}

const plugins = ["TelegramNode", "AiAgentNode", "PgNode", "FakeTodos"].map(
  (libraryName) => ({
    url: `https://unpkg.com/${libraryName}@1.0.0/dist/bundle.js`,
    libraryName,
  }),
);
const names = (nodes: unknown) =>
  filterPluginsUsedByFlow(plugins, nodes).map((item) => item.libraryName);

Deno.test("keeps only the plugins used by the flow", () => {
  const nodes = ["start", "PgNode", "AiAgentNode", "PgNode"].map((type) => ({
    type,
  }));
  assertJsonEqual(names(nodes), ["AiAgentNode", "PgNode"], "used plugins");
});

Deno.test("keeps nothing when no node type equals a libraryName", () => {
  assertJsonEqual(names([{ type: "start" }, { type: "api" }]), [], "built-in");
  assertJsonEqual(names([{ type: "telegram" }]), [], "unmatched type");
});

Deno.test("ignores case, like the custom node lookup", () => {
  assertJsonEqual(names([{ type: "pgnode" }]), ["PgNode"], "case");
});

Deno.test("finds nested plugins and does not mutate the inputs", () => {
  const nodes = [{
    type: "loop",
    setting: {
      nodes: [{
        type: "condition",
        setting: {
          success: [{ type: "TelegramNode" }],
          fail: [{ type: "FakeTodos" }],
        },
      }],
    },
  }];
  const before = structuredClone({ nodes, plugins });
  assertJsonEqual(names(nodes), ["TelegramNode", "FakeTodos"], "nested");
  assertJsonEqual({ nodes, plugins }, before, "inputs");
});

Deno.test("tolerates missing nodes and malformed plugins", () => {
  assertJsonEqual(names(undefined), [], "missing nodes");
  assertJsonEqual(filterPluginsUsedByFlow(undefined, []), [], "no plugins");
  assertJsonEqual(
    filterPluginsUsedByFlow(["legacy", null, {}] as any, [{ type: "PgNode" }]),
    [],
    "malformed plugins",
  );
});
