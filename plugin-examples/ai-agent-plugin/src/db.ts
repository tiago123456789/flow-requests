import type { Sql } from "npm:postgres";

export type SentBy = "user" | "agent";

export type SessionMessage = {
  message: string;
  sentBy: SentBy;
};

export type RagDocument = {
  id: number | string;
  content: string;
  metadata: Record<string, unknown>;
  distance: number;
};

export const HISTORY_LIMIT = 20;

export async function ensureSessionsTable(sql: Sql): Promise<void> {
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS sessions_messages (
      id BIGSERIAL PRIMARY KEY,
      session_id TEXT NOT NULL,
      message TEXT NOT NULL,
      sent_by TEXT NOT NULL CHECK (sent_by IN ('user', 'agent')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await sql.unsafe(
    "CREATE INDEX IF NOT EXISTS sessions_messages_session_idx ON sessions_messages (session_id, created_at)"
  );
}

export async function ensureDocumentsTable(
  sql: Sql,
  dimensions: number
): Promise<void> {
  // The dimension is interpolated into DDL (it cannot be a bind parameter),
  // so it must be validated as a positive integer first.
  if (!Number.isInteger(dimensions) || dimensions <= 0) {
    throw new Error("Embedding dimensions must be a positive integer.");
  }
  await sql.unsafe("CREATE EXTENSION IF NOT EXISTS vector");
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS documents (
      id BIGSERIAL PRIMARY KEY,
      content TEXT NOT NULL,
      metadata JSONB NOT NULL DEFAULT '{}',
      embedding vector(${dimensions}) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

/**
 * Returns the session's last `limit` messages, oldest first.
 * Rows are fetched newest first (created_at DESC) and then reversed.
 */
export async function loadHistory(
  sql: Sql,
  sessionId: string,
  limit = HISTORY_LIMIT
): Promise<SessionMessage[]> {
  const rows = await sql.unsafe<{ message: string; sent_by: SentBy }>(
    `SELECT message, sent_by FROM sessions_messages
     WHERE session_id = $1
     ORDER BY created_at DESC, id DESC
     LIMIT $2`,
    [sessionId, limit]
  );
  return Array.from(rows)
    .reverse()
    .map((row) => ({ message: row.message, sentBy: row.sent_by }));
}

export async function saveMessages(
  sql: Sql,
  sessionId: string,
  messages: SessionMessage[]
): Promise<void> {
  // One row per statement, in order, so ids keep the conversation order
  // even when created_at is identical.
  for (const { message, sentBy } of messages) {
    await sql.unsafe(
      "INSERT INTO sessions_messages (session_id, message, sent_by) VALUES ($1, $2, $3)",
      [sessionId, message, sentBy]
    );
  }
}

export async function insertDocument(
  sql: Sql,
  content: string,
  metadata: Record<string, unknown>,
  embedding: number[]
): Promise<number | string | undefined> {
  const rows = await sql.unsafe<{ id: number | string }>(
    "INSERT INTO documents (content, metadata, embedding) VALUES ($1, $2::text::jsonb, $3::vector) RETURNING id",
    // ::text first: a jsonb-typed param makes postgres.js JSON-encode the
    // already-serialized string again, storing a JSON string, not an object.
    [content, JSON.stringify(metadata), toVectorLiteral(embedding)]
  );
  return rows[0]?.id;
}

export async function searchDocuments(
  sql: Sql,
  embedding: number[],
  k: number
): Promise<RagDocument[]> {
  const rows = await sql.unsafe<RagDocument>(
    `SELECT id, content, metadata, embedding <=> $1::vector AS distance
     FROM documents
     ORDER BY embedding <=> $1::vector
     LIMIT $2`,
    [toVectorLiteral(embedding), k]
  );
  return Array.from(rows);
}

export function toVectorLiteral(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}
