import type { Knex } from "knex";

// Catalog of MCP servers that can be installed from the frontend.
// Filled by db/seeds/mcp_connectors.ts.
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS mcp_connectors (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      link TEXT,
      protocol VARCHAR(10) NOT NULL CHECK (protocol IN ('http', 'stdio')),
      url TEXT,
      headers JSONB NOT NULL DEFAULT '{}'::jsonb,
      envs JSONB NOT NULL DEFAULT '{}'::jsonb,
      command TEXT,
      args JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS mcp_connectors`);
}
