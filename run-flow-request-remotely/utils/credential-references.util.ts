/**
 * Resolves `$credential.KEY_NAME` references inside flow nodes.
 *
 * References are rewritten to expressions that read the engine state instead
 * of being replaced by the secret: NodeBase.parseExpression evaluates whatever
 * is inside `{{ }}`, so a secret pasted into the text could run as code.
 */
const REFERENCE = /\$credential\.(\w+)/g;
const EXPRESSION_OR_REFERENCE = /{{(.*?)}}|\$credential\.(\w+)/g;
const ONLY_REFERENCE = /^\s*\$credential\.(\w+)\s*$/;

// Single quotes, so the expression stays valid inside JSON text settings.
const stateValue = (key: string) => `this.state.credentials['${key}']`;

// parseExpression inserts the result with String.replace, which reads "$$" and
// "$&" as special patterns. Doubling each "$" keeps the secret unchanged.
const directExpression = (key: string) =>
  `{{${stateValue(key)}.replaceAll('$', '$$$$')}}`;

function rewriteText(text: string, keys: Set<string>): string {
  return text.replace(
    EXPRESSION_OR_REFERENCE,
    (match: string, expression?: string, bareKey?: string) => {
      const key = bareKey ?? expression?.match(ONLY_REFERENCE)?.[1];
      if (key) {
        keys.add(key);
        return directExpression(key);
      }
      return match.replace(REFERENCE, (_reference, usedKey: string) => {
        keys.add(usedKey);
        return stateValue(usedKey);
      });
    },
  );
}

function rewriteValue(value: unknown, keys: Set<string>): unknown {
  if (typeof value === "string") return rewriteText(value, keys);
  if (Array.isArray(value)) return value.map((item) => rewriteValue(item, keys));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([name, item]) => [
        name,
        rewriteValue(item, keys),
      ]),
    );
  }
  return value;
}

/** Returns a rewritten copy of the nodes and the credential keys they use. */
export function rewriteCredentialReferences<T>(
  nodes: T,
): { nodes: T; keys: string[] } {
  const keys = new Set<string>();
  const rewritten = rewriteValue(nodes, keys) as T;
  return { nodes: rewritten, keys: [...keys] };
}
