#!/usr/bin/env node
/**
 * Postgres migration tool (node-postgres, `pg`).
 *
 *   node scripts/migrate.mjs up       apply pending files (default, used by the build)
 *   node scripts/migrate.mjs status   applied and pending, from `_migrations` when connected
 *   node scripts/migrate.mjs new <name>
 *
 * Each file in migrations/ runs in one transaction and is recorded by basename.
 * The read is non-recursive, so migrations/auth/ stays out until it is copied up.
 * No DATABASE_URL: `up` skips and the PGLite preview applies the same files
 * itself (see src/lib/db.ts). `status` then lists the files only.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";
import { nextMigrationName, pendingMigrations } from "./migration-plan.mjs";

const databaseUrl = process.env.DATABASE_URL?.trim() || "";
const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");

async function listFiles() {
  try {
    return await readdir(migrationsDir);
  } catch {
    return [];
  }
}

async function withClient(run) {
  const pool = new pg.Pool({ connectionString: databaseUrl, max: 1 });
  const client = await pool.connect();
  try {
    return await run(client);
  } finally {
    client.release();
    await pool.end();
  }
}

async function appliedNames(client) {
  await client.query(
    "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())",
  );
  return (await client.query("SELECT name FROM _migrations")).rows.map((row) => row.name);
}

async function migrateUp() {
  if (!databaseUrl) {
    console.log(
      "[migrate] DATABASE_URL not set — skipping (the PGLite fallback migrates itself).",
    );
    return;
  }
  const entries = await listFiles();
  if (pendingMigrations(entries, []).length === 0) {
    console.log("[migrate] no migrations — nothing to do.");
    return;
  }
  await withClient(async (client) => {
    const applied = await appliedNames(client);
    let count = 0;
    for (const { name } of pendingMigrations(entries, applied)) {
      const text = await readFile(join(migrationsDir, name), "utf8");
      try {
        await client.query("BEGIN");
        await client.query(text);
        await client.query("INSERT INTO _migrations (name) VALUES ($1)", [name]);
        await client.query("COMMIT");
      } catch (err) {
        console.error(`[migrate] error applying ${name}`);
        try {
          await client.query("ROLLBACK");
        } catch {
          // ROLLBACK fails when the connection died — keep the original error.
        }
        throw err;
      }
      console.log(`[migrate] applied ${name}`);
      count += 1;
    }
    console.log(count ? `[migrate] done — ${count} migration(s) applied.` : "[migrate] up to date.");
  });
}

async function status() {
  const known = pendingMigrations(await listFiles(), []).map((entry) => entry.name);
  if (!databaseUrl) {
    console.log("[migrate] DATABASE_URL not set — file list only.");
    for (const name of known) console.log(`pending  ${name}`);
    if (known.length === 0) console.log("[migrate] no migrations.");
    return;
  }
  const applied = new Set(await withClient(appliedNames));
  for (const name of known) {
    console.log(`${applied.has(name) ? "applied" : "pending"}  ${name}`);
  }
  for (const name of [...applied].filter((item) => !known.includes(item)).sort()) {
    console.log(`missing  ${name}`);
  }
}

async function createMigration(slug) {
  const name = nextMigrationName(await listFiles(), slug ?? "");
  await writeFile(join(migrationsDir, name), `-- ${name}\n`);
  console.log(`[migrate] created ${name}`);
}

const [command = "up", ...rest] = process.argv.slice(2);
const run =
  command === "up"
    ? migrateUp()
    : command === "status"
      ? status()
      : command === "new"
        ? createMigration(rest.join(" "))
        : Promise.reject(new Error("use: up | status | new <name>"));

run.catch((err) => {
  console.error("[migrate] failed:", err?.message || err);
  for (const key of ["code", "detail", "hint", "position", "where"]) {
    if (err?.[key] != null) console.error(`[migrate]   ${key}: ${err[key]}`);
  }
  process.exit(1);
});
