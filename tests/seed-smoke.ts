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
    const [hn] = await db`SELECT participation_mode FROM sources WHERE id = 'rss-hn-frontpage'`;
    assert.equal(hn?.participation_mode, "editorial", "Hacker News enters the ordinary editorial pipeline");
    const [budget] = await db`SELECT per_minute, per_hour, per_day FROM budgets WHERE service = 'llm'`;
    assert.equal(budget?.per_minute, 8);
    assert.equal(budget?.per_hour, 1000);
    assert.equal(budget?.per_day, 20000);
    const [agnesBudget] = await db`SELECT per_minute FROM budgets WHERE service = 'agnes-b'`;
    assert.equal(agnesBudget?.per_minute, 3, "the second Agnes account has its own request limit");

    const checkRoutes = `
      import assert from 'node:assert/strict';
      import { modelFor, setModelOverride } from '@aihot/backend/editorial/models';
      import { MODELS } from '@aihot/backend/providers/llm';
      import { closeDb } from '@aihot/backend/db';
      try {
        assert.equal(MODELS['agnes-a'].apiKeyEnv, 'LLM_API_KEY');
        assert.equal(MODELS['agnes-b'].apiKeyEnv, 'AGNES_B_API_KEY');
        assert.equal(MODELS['agnes-b'].service, 'agnes-b');
        for (const step of ['prefilter', 'structure', 'score', 'understand', 'summarize']) {
          assert.equal(await modelFor(step), 'default');
        }
        await setModelOverride('score', 'agnes-b', 'seed-smoke');
        assert.equal(await modelFor('score'), 'agnes-b');
        assert.equal(await modelFor('structure'), 'default');
      } finally {
        await closeDb();
      }
    `;
    execFileSync(process.execPath, ["--input-type=module", "-e", checkRoutes], {
      env: { ...process.env, DATABASE_URL: url.toString(), LLM_MODEL: "agnes-3.0-flash", AGNES_B_API_KEY: "fixture-account-b" },
      stdio: "inherit",
    });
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
