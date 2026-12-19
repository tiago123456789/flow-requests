import type { Knex } from "knex";

// Initial schema. Written idempotently (IF NOT EXISTS) so it also applies
// cleanly to databases created by the old `initDatabase()` check-by-check code.
export async function up(knex: Knex): Promise<void> {
  await knex.raw(`
    CREATE TABLE IF NOT EXISTS flow_requests (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name varchar(255),
      data JSONB,
      flow JSONB,
      description TEXT,
      schema JSONB NOT NULL DEFAULT '[]'::jsonb
    )
  `);

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS forms_flows (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      flow_request_id UUID NOT NULL REFERENCES flow_requests(id) ON DELETE CASCADE,
      description VARCHAR(150) NOT NULL DEFAULT ''
    )
  `);
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_forms_flows_flow_request_id ON forms_flows(flow_request_id)`,
  );

  // Upgrade flow_requests created by older versions.
  await knex.raw(`ALTER TABLE flow_requests ADD COLUMN IF NOT EXISTS flow JSONB`);
  await knex.raw(`ALTER TABLE flow_requests ADD COLUMN IF NOT EXISTS description TEXT`);
  await knex.raw(
    `ALTER TABLE flow_requests ADD COLUMN IF NOT EXISTS schema JSONB NOT NULL DEFAULT '[]'::jsonb`,
  );

  // Backfill explicit columns from legacy `data` payload.
  await knex("flow_requests")
    .whereNull("flow")
    .whereNotNull("data")
    .update({ flow: knex.raw("data->'flow'") });
  await knex("flow_requests")
    .whereNull("description")
    .whereNotNull("data")
    .update({ description: knex.raw("data->>'description'") });
  await knex("flow_requests")
    .whereRaw("schema = '[]'::jsonb")
    .whereNotNull("data")
    .whereRaw("jsonb_exists(data, 'schema')")
    .update({ schema: knex.raw("data->'schema'") });

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS scheduled_flows (
      id BIGSERIAL PRIMARY KEY,
      cron_expression VARCHAR NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      next_execution_at TIMESTAMPTZ NOT NULL,
      flow_request_id UUID NOT NULL
        REFERENCES flow_requests(id) ON DELETE CASCADE
    )
  `);
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_scheduled_flows_next_execution_at ON scheduled_flows(next_execution_at)`,
  );

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS mcp_flows (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(64) UNIQUE NOT NULL CHECK (name ~ '^[a-zA-Z0-9_-]{1,64}$'),
      description TEXT NOT NULL,
      schema JSONB NOT NULL DEFAULT '[]',
      flow_request_id UUID,
      config JSONB,
      server_name VARCHAR(255),
      created_at TIMESTAMPTZ DEFAULT now(),
      updated_at TIMESTAMPTZ DEFAULT now()
    )
  `);
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_mcp_flows_flow_request_id ON mcp_flows(flow_request_id)`,
  );
  // Upgrade mcp_flows created by older versions.
  await knex.raw(`ALTER TABLE mcp_flows ADD COLUMN IF NOT EXISTS config JSONB`);
  await knex.raw(`ALTER TABLE mcp_flows ADD COLUMN IF NOT EXISTS server_name VARCHAR(255)`);
  // flow_request_id is nullable so proxy rows need no flow_request.
  await knex.raw(`
    ALTER TABLE mcp_flows
      ALTER COLUMN flow_request_id DROP NOT NULL,
      DROP CONSTRAINT IF EXISTS mcp_flows_flow_request_id_fkey
  `);
  await knex.raw(`
    ALTER TABLE mcp_flows
      ADD CONSTRAINT mcp_flows_flow_request_id_fkey
        FOREIGN KEY (flow_request_id)
        REFERENCES flow_requests(id)
        ON DELETE CASCADE
        NOT VALID
  `);

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS mcp_groups (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR(255) NOT NULL UNIQUE,
      jwt_token TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      CONSTRAINT mcp_groups_name_not_blank CHECK (length(trim(name)) > 0)
    )
  `);

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS mcp_group_tools (
      group_id UUID NOT NULL
        REFERENCES mcp_groups(id) ON DELETE CASCADE,
      tool_name VARCHAR(64) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

      PRIMARY KEY (group_id, tool_name),
      CONSTRAINT mcp_group_tools_name_not_blank CHECK (length(trim(tool_name)) > 0)
    )
  `);
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_mcp_group_tools_tool_name ON mcp_group_tools(tool_name)`,
  );

  await knex.raw(`
    CREATE TABLE IF NOT EXISTS flows_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      flow_request_id UUID REFERENCES flow_requests(id) ON DELETE SET NULL,
      data JSONB NOT NULL DEFAULT '[]'::jsonb,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_flows_logs_flow_request_id ON flows_logs(flow_request_id)`,
  );
  await knex.raw(
    `CREATE INDEX IF NOT EXISTS idx_flows_logs_executed_at ON flows_logs(executed_at)`,
  );
}

export async function down(knex: Knex): Promise<void> {
  await knex.raw(`DROP TABLE IF EXISTS flows_logs`);
  await knex.raw(`DROP TABLE IF EXISTS mcp_group_tools`);
  await knex.raw(`DROP TABLE IF EXISTS mcp_groups`);
  await knex.raw(`DROP TABLE IF EXISTS mcp_flows`);
  await knex.raw(`DROP TABLE IF EXISTS scheduled_flows`);
  await knex.raw(`DROP TABLE IF EXISTS forms_flows`);
  await knex.raw(`DROP TABLE IF EXISTS flow_requests`);
}
