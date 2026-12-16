#!/usr/bin/env node
/**
 * Prisma owns Postgres migrations.
 *
 *   node scripts/prisma-migrate.mjs up       prisma migrate deploy (build)
 *   node scripts/prisma-migrate.mjs status
 *   node scripts/prisma-migrate.mjs new <name>
 *
 * No DATABASE_URL: up skips, and the PGLite preview applies
 * prisma/migrations itself (see src/lib/db.ts). The numbered files in
 * migrations/ stay the auth copy the preview already runs.
 */
import { readdir, writeFile, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const migrationsDir = join(root, "prisma/migrations");
const databaseUrl = process.env.DATABASE_URL?.trim() || "";
const prismaBin = join(root, "node_modules/prisma/build/index.js");

function slugOf(raw) {
  const clean = (raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!clean) throw new Error("migration name is empty");
  return clean;
}

function runPrisma(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [prismaBin, ...args], {
      cwd: root,
      stdio: "inherit",
      env: process.env,
    });
    child.on("error", reject);
    child.on("exit", (code) => resolve(code ?? 1));
  });
}

async function folders() {
  const entries = await readdir(migrationsDir, { withFileTypes: true }).catch(() => []);
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

async function migrateUp() {
  if (!databaseUrl) {
    console.log(
      "[migrate] DATABASE_URL not set — skipping (the PGLite fallback migrates itself).",
    );
    return 0;
  }
  return runPrisma(["migrate", "deploy"]);
}

async function status() {
  const known = await folders();
  if (!databaseUrl) {
    console.log("[migrate] DATABASE_URL not set — Prisma folder list only.");
    for (const name of known) console.log(`pending  ${name}`);
    if (known.length === 0) console.log("[migrate] no migrations.");
    return 0;
  }
  return runPrisma(["migrate", "status"]);
}

async function createMigration(raw) {
  const slug = slugOf(raw);
  const stamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  const name = `${stamp}_${slug}`;
  const dir = join(migrationsDir, name);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, "migration.sql"), `-- ${name}\n`);
  console.log(`[migrate] created prisma/migrations/${name}/migration.sql`);
  return 0;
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

run
  .then((code) => {
    if (code) process.exit(code);
  })
  .catch((err) => {
    console.error("[migrate] failed:", err?.message || err);
    process.exit(1);
  });
