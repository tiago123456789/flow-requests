import type { Knex } from "knex";

// Secrets shared between flows, referenced as $credential.KEY_NAME.
// `value` holds the AES-256-GCM string produced by utils/crypto.util.ts.
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS credentials (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      key VARCHAR(255) NOT NULL UNIQUE,
      value TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT credentials_key_format CHECK (key ~ '^[A-Z0-9_]+$')
    )
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS credentials`);
}
