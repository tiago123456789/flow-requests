type Item = Record<string, any>;

function collectNodeTypes(nodes: unknown, types: Set<string>): Set<string> {
  if (!Array.isArray(nodes)) return types;

  for (const node of nodes) {
    if (typeof node?.type === "string") types.add(node.type.toLowerCase());
    // Steps nested in condition branches and loops.
    collectNodeTypes(node?.setting?.success, types);
    collectNodeTypes(node?.setting?.fail, types);
    collectNodeTypes(node?.setting?.nodes, types);
  }
  return types;
}

/**
 * Keeps only the plugins whose `libraryName` equals the `type` of a flow node,
 * so a run does not install plugins the flow never uses. Case is ignored, as
 * in CustomNodeManager.getCustomNodeByType.
 *
 * Mirrors run-flow-request-remotely/utils/filter-plugins.util.ts: keep both in
 * sync.
 */
export function filterPluginsUsedByFlow<T extends Item>(
  plugins: T[] | null | undefined,
  nodes: unknown,
): T[] {
  if (!Array.isArray(plugins)) return [];
  const types = collectNodeTypes(nodes, new Set());
  return plugins.filter(
    (plugin) =>
      typeof plugin?.libraryName === "string" &&
      types.has(plugin.libraryName.toLowerCase()),
  );
}
