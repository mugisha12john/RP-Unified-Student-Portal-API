import fs from "node:fs/promises";
import path from "node:path";
import { pool } from "./db";

async function migrate() {
  await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY, name TEXT NOT NULL UNIQUE, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  const folder = path.resolve(process.cwd(), "migrations");
  const files = (await fs.readdir(folder))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const name of files) {
    const existing = await pool.query(
      "SELECT 1 FROM schema_migrations WHERE name = $1",
      [name],
    );
    if (existing.rowCount) continue;
    const sql = await fs.readFile(path.join(folder, name), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations(name) VALUES ($1)", [
        name,
      ]);
      await client.query("COMMIT");
      console.info(`Applied migration ${name}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}

migrate()
  .then(() => pool.end())
  .catch(async (error: unknown) => {
    console.error("Migration failed", error);
    await pool.end();
    process.exitCode = 1;
  });
