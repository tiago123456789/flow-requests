import knex from "knex";
import { getEncryptKey } from "../utils/crypto.util.ts";

let db: ReturnType<typeof knex> | null = null;

export function getDb() {
  if (!db) {
    db = knex({
      client: "pg",
      connection: Deno.env.get("DB_URL"),
      migrations: {
        // Absolute path so it works regardless of the current working directory.
        directory: new URL("./migrations", import.meta.url).pathname,
        tableName: "knex_migrations",
        extension: "ts",
        loadExtensions: [".ts"],
      },
      seeds: {
        directory: new URL("./seeds", import.meta.url).pathname,
        extension: "ts",
        loadExtensions: [".ts"],
      },
    });
  }
  return db;
}

export async function initDatabase() {
  // Validate ENCRYPT_KEY early so the server fails loudly before it starts
  // serving requests rather than failing silently on the first save or run.
  await getEncryptKey();

  const database = getDb();
  try {
    const [batchNo, log] = await database.migrate.latest();

    if (log.length === 0) {
      console.log("Database is already up to date.");
    } else {
      console.log(`Batch ${batchNo} run: ${log.length} migrations`);
      console.log("Executed files:", log);
    }
  } catch (error) {
    console.error("Migration failed:", error);
    Deno.exit(1);
  }

  // Seeds only fill the connectors catalog, so a failure must not stop the server.
  try {
    await database.seed.run();
  } catch (error) {
    console.error("Seed failed:", error);
  }
}

export function isWebhookMode() {
  return Deno.env.get("WEBHOOK_MODE") === "true";
}
