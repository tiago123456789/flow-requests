import { INITIAL_NODES } from "@/utils/nodes";
import { parseBeforeRunOrSave } from "@/utils/workflow";

type Item = { [key: string]: any };
interface Canvas {
  nodes: Item[];
  edges: Item[];
}

const NODE_GAP_Y = 150;
const BRANCH_GAP_X = 320;

const VISUAL_DATA_BY_TYPE: { [key: string]: Item } = {
  start: { label: "Start" },
  api: { label: "API" },
  condition: { label: "Condition", trueLabel: "True", falseLabel: "False" },
  code: { label: "Code" },
  loop: { label: "Loop" },
};

function decodeCode(code: string): string {
  const bytes = Uint8Array.from(atob(code || ""), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function toLoopSource(source: any): string {
  if (source === undefined || source === null) return "";
  return typeof source === "string" ? source : JSON.stringify(source);
}

function toNodeData(step: Item): Item {
  const setting = step.setting || {};
  const data: Item = { ...VISUAL_DATA_BY_TYPE[step.type], name: step.name };

  switch (step.type) {
    case "start":
      return data;
    case "api":
      return {
        ...data,
        method: String(setting.method || "GET").toUpperCase(),
        endpoint: setting.url,
        headers: setting.headers ?? [{}],
        body: setting.body ?? [{}],
      };
    case "code":
      return {
        ...data,
        code: decodeCode(setting.code),
        params: setting.params,
      };
    case "condition":
      return {
        ...data,
        condition: {
          left: String(setting.condition?.left?.value ?? ""),
          operator: setting.condition?.operator,
          right: String(setting.condition?.right?.value ?? ""),
        },
      };
    case "loop":
      return { ...data, source: toLoopSource(setting.source) };
    default:
      return { label: step.type, ...setting, name: step.name };
  }
}

function buildCanvas(steps: Item[]): Canvas {
  const nodes: Item[] = [];
  const edges: Item[] = [];
  let nextY = 100;

  const addSteps = (
    items: Item[],
    x: number,
    branch?: { parentId: string; pathCondition: string },
  ) => {
    let previous: Item | null = null;

    for (const step of items) {
      const node: Item = {
        id: `${nodes.length + 1}`,
        type: step.type,
        position: { x, y: nextY },
        data: toNodeData(step),
      };
      nextY += NODE_GAP_Y;
      nodes.push(node);

      // The engine never continues past a condition, so a step placed after one
      // hangs from the branch itself (or stays unconnected at the top level).
      const follows = previous && previous.type !== "condition";
      const source = follows ? previous!.id : branch?.parentId;
      if (source) {
        const sourceHandle = follows
          ? previous!.type === "loop" ? "done" : null
          : branch!.pathCondition;
        edges.push({
          id: `edge-${source}${sourceHandle ? `-${sourceHandle}` : ""}-${node.id}`,
          source,
          sourceHandle,
          target: node.id,
          targetHandle: null,
          // parentId + pathCondition are what assigns a step to a branch on save.
          ...branch,
        });
      }

      const setting = step.setting || {};
      if (step.type === "condition") {
        addSteps(setting.success || [], x - BRANCH_GAP_X, {
          parentId: node.id,
          pathCondition: "true",
        });
        addSteps(setting.fail || [], x + BRANCH_GAP_X, {
          parentId: node.id,
          pathCondition: "false",
        });
      } else if (step.type === "loop") {
        addSteps(setting.nodes || [], x + BRANCH_GAP_X, {
          parentId: node.id,
          pathCondition: "loop",
        });
      }
      previous = node;
    }
  };

  addSteps(steps, 250);
  return { nodes, edges };
}

export function compileCanvas({ nodes, edges }: Canvas): Item[] {
  const mapNodesById = Object.fromEntries(nodes.map((node) => [node.id, node]));
  const ignoreNodeById: { [key: string]: boolean } = {};
  const steps: Item[] = [];
  nodes.forEach((node, index) => {
    if (ignoreNodeById[node.id]) return;
    steps.push(
      parseBeforeRunOrSave(node, mapNodesById, ignoreNodeById, index, edges, true),
    );
  });
  return steps;
}

/** JSON with sorted keys, so key order does not affect comparisons. */
function stable(value: any): string {
  return JSON.stringify(value ?? null, (_key, item) =>
    item && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(
          Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : item,
  );
}

function sameSteps(original: Item[] = [], compiled: Item[] = []): boolean {
  return (
    original.length === compiled.length &&
    original.every((step, index) => sameStep(step, compiled[index]))
  );
}

function sameStep(original: Item, compiled: Item): boolean {
  if (original.type !== compiled.type || original.name !== compiled.name) {
    return false;
  }

  const before = original.setting || {};
  const after = compiled.setting || {};
  if (!VISUAL_DATA_BY_TYPE[original.type]) {
    // Plugins gain visual fields, but must not lose or change any setting.
    return Object.keys(before)
      .filter((key) => key !== "name" && key !== "isCustomNode")
      .every((key) => stable(before[key]) === stable(after[key]));
  }
  // Same mapping on both sides, so harmless normalizations are not differences.
  if (stable(toNodeData(original)) !== stable(toNodeData(compiled))) return false;

  return (
    sameSteps(before.success, after.success) &&
    sameSteps(before.fail, after.fail) &&
    sameSteps(before.nodes, after.nodes)
  );
}

/**
 * Recreates the editor canvas from compiled steps, for flows saved without
 * `originalWorkflow`. Returns null when saving the rebuilt canvas would lose
 * or change any step, so such a flow is never opened for edition.
 */
export function rebuildCanvas(steps: Item[]): Canvas | null {
  if (steps.length === 0) {
    return { nodes: structuredClone(INITIAL_NODES), edges: [] };
  }
  try {
    const canvas = buildCanvas(structuredClone(steps));
    // Compiling mutates node data, so check a copy.
    const compiled = compileCanvas(structuredClone(canvas));
    return sameSteps(steps, compiled) ? canvas : null;
  } catch (error) {
    console.error("Failed to rebuild the flow canvas:", error);
    return null;
  }
}
