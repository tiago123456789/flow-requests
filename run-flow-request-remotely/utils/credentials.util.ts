import { getDb } from "../db/knex.ts";
import { decryptFlowBlob, encryptFlowBlob } from "./crypto.util.ts";

/** Saved values are write-only, so they are never part of this view. */
export type CredentialView = {
  id: string;
  key: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

const VIEW_COLUMNS = ["id", "key", "description", "created_at", "updated_at"];
const MAX_KEY_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 255;

export class CredentialError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "CredentialError";
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null &&
    (error as { code?: unknown }).code === "23505";
}

/** "Chave da Produção" -> "CHAVE_DA_PRODUCAO" */
export function normalizeCredentialKey(key: unknown): string {
  if (typeof key !== "string" || !key.trim()) {
    throw new CredentialError(400, "key must be a non-empty string");
  }
  const normalized = key
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, "_");
  if (!/^[A-Z0-9_]+$/.test(normalized)) {
    throw new CredentialError(
      400,
      "key must contain only letters, numbers, spaces and underscores",
    );
  }
  if (normalized.length > MAX_KEY_LENGTH) {
    throw new CredentialError(
      400,
      `key must be ${MAX_KEY_LENGTH} characters or fewer`,
    );
  }
  return normalized;
}

function validateValue(value: unknown): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new CredentialError(400, "value must be a non-empty string");
  }
  return value;
}

/** Descriptions are optional: a missing or blank one is stored as null. */
function normalizeDescription(description: unknown): string | null {
  if (description === undefined || description === null) return null;
  if (typeof description !== "string") {
    throw new CredentialError(400, "description must be a string");
  }
  const normalized = description.trim();
  if (normalized.length > MAX_DESCRIPTION_LENGTH) {
    throw new CredentialError(
      400,
      `description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer`,
    );
  }
  return normalized || null;
}

export async function listCredentialNames(): Promise<
  Array<Pick<CredentialView, "key" | "description">>
> {
  return await getDb()("credentials")
    .select("key", "description")
    .orderBy("key");
}

export async function getCredentialsPage(
  page: number,
  limit: number,
  search = "",
): Promise<{ credentials: CredentialView[]; total: number }> {
  const db = getDb();
  const term = search.trim();
  // Escape LIKE wildcards so the term matches literally (Postgres escape char is `\`).
  const pattern = `%${term.replace(/[\\%_]/g, "\\$&")}%`;
  const baseQuery = () => {
    const query = db("credentials");
    if (term) query.whereILike("key", pattern);
    return query;
  };
  const [countResult, credentials] = await Promise.all([
    baseQuery().count<{ count: string }[]>("id as count").first(),
    baseQuery()
      .select(VIEW_COLUMNS)
      .orderBy("key")
      .offset((page - 1) * limit)
      .limit(limit),
  ]);
  return { credentials, total: Number(countResult?.count ?? 0) };
}

export async function getCredential(
  id: string,
): Promise<CredentialView | null> {
  const row = await getDb()("credentials")
    .select(VIEW_COLUMNS)
    .where("id", id)
    .first();
  return row ?? null;
}

export async function createCredential(
  input: { key: unknown; value: unknown; description?: unknown },
): Promise<CredentialView> {
  const key = normalizeCredentialKey(input.key);
  const description = normalizeDescription(input.description);
  const value = await encryptFlowBlob(validateValue(input.value));
  try {
    const [created] = await getDb()("credentials")
      .insert({ key, value, description })
      .returning(VIEW_COLUMNS);
    return created;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CredentialError(409, `Credential "${key}" already exists`);
    }
    throw error;
  }
}

/**
 * Changes the value, the description or both; omitted fields are kept.
 * The key cannot change: renaming would break the flows using it.
 */
export async function updateCredential(
  id: string,
  input: { value?: unknown; description?: unknown },
): Promise<CredentialView | null> {
  const changes: { value?: string; description?: string | null } = {};
  if (input.description !== undefined) {
    changes.description = normalizeDescription(input.description);
  }
  if (input.value !== undefined) {
    changes.value = await encryptFlowBlob(validateValue(input.value));
  }
  if (Object.keys(changes).length === 0) {
    throw new CredentialError(400, "value or description is required");
  }
  const db = getDb();
  const [updated] = await db("credentials")
    .where("id", id)
    .update({ ...changes, updated_at: db.fn.now() })
    .returning(VIEW_COLUMNS);
  return updated ?? null;
}

export async function deleteCredential(id: string): Promise<boolean> {
  const deleted = await getDb()("credentials").where("id", id).del();
  return deleted > 0;
}

/** Decrypts the given credentials for a flow execution. */
export async function getCredentialValues(
  keys: string[],
): Promise<Record<string, string>> {
  if (keys.length === 0) return {};

  const rows = await getDb()("credentials")
    .select("key", "value")
    .whereIn("key", keys);
  const found = new Set(rows.map((row) => row.key));
  const missing = keys.filter((key) => !found.has(key));
  if (missing.length > 0) {
    throw new CredentialError(
      404,
      `Credential(s) not found: ${missing.join(", ")}`,
    );
  }

  const entries = await Promise.all(
    rows.map(async (row) => [row.key, await decryptFlowBlob(row.value)]),
  );
  return Object.fromEntries(entries);
}
