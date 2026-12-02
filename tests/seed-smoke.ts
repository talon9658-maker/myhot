// The Compose test starts an empty PostgreSQL instance. Exercise the same initialization as deployment.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import postgres from "postgres";

const template = "postgres://postgres@db:5432/gamehot_ci";
assert.equal(process.env.DATABASE_URL, template, "run in the Docker Compose test project");
const database = "gamehot_seed_ci";
const url = new URL(template);
const server = postgres(url.toString(), { max: 1 });
let created = false;
try {
  await server`CREATE DATABASE ${server(database)}`;
  created = true;
  url.pathname = `/${database}`;
  for (const script of ["migrate", "seed"]) {
    execFileSync(process.execPath, [`scripts/${script}.ts`], {
      env: { ...process.env, DATABASE_URL: url.toString() }, stdio: "inherit",
    });
  }
  const db = postgres(url.toString(), { max: 1 });
  try {
    const { sources } = JSON.parse(readFileSync(new URL("../industry/sources.json", import.meta.url), "utf8"));
    const [sourceCount] = await db`SELECT count(*)::int AS total, count(*) FILTER (WHERE enabled)::int AS enabled FROM sources`;
    assert.equal(sourceCount?.total, sources.length);
    assert.equal(sourceCount?.enabled, sources.filter((source: { enabled?: boolean }) => source.enabled !== false).length);
    const [budget] = await db`SELECT per_minute, per_hour, per_day FROM budgets WHERE service = 'llm'`;
    assert.equal(budget?.per_minute, 8);
    assert.equal(budget?.per_hour, 1000);
    assert.equal(budget?.per_day, 20000);
  } finally {
    await db.end();
  }
} finally {
  try {
    if (created) await server`DROP DATABASE ${server(database)}`;
  } finally {
    await server.end();
  }
}
