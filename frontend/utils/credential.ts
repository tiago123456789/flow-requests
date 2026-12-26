/** Mirrors the server: "Chave da Produção" -> "CHAVE_DA_PRODUCAO". */
export function normalizeCredentialKey(key: string): string {
  return key
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, "_");
}

export function isValidCredentialKey(key: string): boolean {
  return /^[A-Z0-9_]{1,255}$/.test(key);
}

/** Credential keys referenced as $credential.KEY_NAME anywhere in the nodes. */
export function findCredentialKeys(nodes: unknown): string[] {
  const text = JSON.stringify(nodes) ?? "";
  const matches = text.matchAll(/\$credential\.(\w+)/g);
  return [...new Set([...matches].map((match) => match[1]))];
}
