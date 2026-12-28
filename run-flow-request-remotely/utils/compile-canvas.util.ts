type Item = Record<string, any>;

export interface Canvas {
  nodes: Item[];
  edges: Item[];
}

const BRANCHES_BY_TYPE: Record<string, string[]> = {
  condition: ["true", "false"],
  loop: ["loop"],
};

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""));
}

function toConditionSide(raw: unknown) {
  const value = String(raw ?? "");
  return {
    type: value.startsWith("this.state") ? "expression" : "raw",
    value,
  };
}

/**
 * Compiles the editor canvas (`originalWorkflow`) into the steps the workflow
 * engine runs. Mirrors `parseBeforeRunOrSave` in frontend/utils/workflow.ts:
 * keep both in sync. The canvas is not mutated.
 */
export function compileCanvas({ nodes, edges }: Canvas): Item[] {
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const indexById = new Map(nodes.map((node, index) => [node.id, index]));

  // Edges that place their target inside a condition/loop branch.
  const branchEdges = edges.filter((edge) => {
    const parent = nodesById.get(edge.parentId);
    return parent &&
      BRANCHES_BY_TYPE[parent.type]?.includes(edge.pathCondition);
  });
  const branchNodeIds = new Set(branchEdges.map((edge) => edge.target));
  const compiledIds = new Set<string>();

  const compileBranch = (
    parentId: string,
    pathCondition: string,
    ancestors: string[],
  ): Item[] =>
    branchEdges
      .filter((edge) =>
        edge.parentId === parentId && edge.pathCondition === pathCondition
      )
      .map((edge) => {
        const node = nodesById.get(edge.target);
        if (!node) {
          throw new Error(
            `Edge from "${edge.source}" targets node "${edge.target}", which does not exist`,
          );
        }
        return compileNode(node, ancestors);
      });

  const compileNode = (node: Item, ancestors: string[]): Item => {
    if (ancestors.includes(node.id)) {
      throw new Error(`Node "${node.id}" is nested inside itself`);
    }
    compiledIds.add(node.id);

    const path = [...ancestors, node.id];
    const data: Item = node.data ?? {};
    const step = {
      type: node.type,
      name: data.name ||
        `trigger_${node.type}_${indexById.get(node.id)! + 1}`.toLowerCase(),
    };
    const io = { input: {}, output: {} };

    switch (node.type) {
      case "start":
        return { ...step, ...io };
      case "code":
        return {
          ...step,
          setting: { code: toBase64(data.code ?? ""), params: data.params },
          ...io,
        };
      case "api":
        return {
          ...step,
          setting: {
            method: data.method ?? "GET",
            url: data.endpoint,
            headers: structuredClone(data.headers ?? []),
            body: structuredClone(data.body ?? []),
          },
          ...io,
        };
      case "condition":
        return {
          ...step,
          setting: {
            condition: {
              left: toConditionSide(data.condition?.left),
              right: toConditionSide(data.condition?.right),
              operator: data.condition?.operator,
            },
            success: compileBranch(node.id, "true", path),
            fail: compileBranch(node.id, "false", path),
          },
          ...io,
        };
      case "loop":
        return {
          ...step,
          setting: {
            source: structuredClone(data.source ?? []),
            nodes: compileBranch(node.id, "loop", path),
          },
          ...io,
        };
      default: {
        const { isCustomNode: _isCustomNode, ...setting } = structuredClone(
          data,
        );
        return { ...step, setting: { ...setting, name: step.name }, ...io };
      }
    }
  };

  const steps = nodes
    .filter((node) => !branchNodeIds.has(node.id))
    .map((node) => compileNode(node, []));

  // Branch nodes unreachable from the top level can only be a cycle.
  const unreachable = nodes.find((node) => !compiledIds.has(node.id));
  if (unreachable) {
    throw new Error(`Node "${unreachable.id}" is nested inside itself`);
  }
  return steps;
}
