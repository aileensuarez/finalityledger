import { test } from "node:test";
import assert from "node:assert/strict";
import pg from "pg";
import { readFile } from "node:fs/promises";
test("PostgreSQL constraints, generated filters, seed idempotence and keyset traversal", async () => {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query("BEGIN");
  try {
    const chain = (
      await db.query(
        "SELECT id,finality_model,block_seconds FROM chains WHERE slug='bitcoin'",
      )
    ).rows[0];
    assert.equal(chain.finality_model, "pow");
    assert.equal(Number(chain.block_seconds), 600);
    await db.query("SAVEPOINT overlap");
    await assert.rejects(
      db.query(
        "INSERT INTO confirmation_tiers(chain_id,risk_level,confirmations,label,notes) VALUES($1,'balanced','[2,5)','Conflict','Test')",
        [chain.id],
      ),
      { code: "23P01" },
    );
    await db.query("ROLLBACK TO SAVEPOINT overlap");
    await db.query(
      "INSERT INTO confirmation_tiers(chain_id,risk_level,confirmations,label,notes) VALUES($1,'exploratory','[1,3)','A','Test'),($1,'exploratory','[3,5)','B','Test')",
      [chain.id],
    );
    const before = (
      await db.query("SELECT count(*)::int AS n FROM settlement_profiles")
    ).rows[0].n;
    await db.query(await readFile("core/backend/db/seed.sql", "utf8"));
    await db.query(await readFile("core/backend/db/seed.sql", "utf8"));
    assert.equal(
      (await db.query("SELECT count(*)::int AS n FROM settlement_profiles"))
        .rows[0].n,
      before,
    );
    let after = 0;
    const ids = [];
    for (;;) {
      const batch = (
        await db.query(
          "SELECT id FROM settlement_profiles WHERE id>$1 ORDER BY id LIMIT 3",
          [after],
        )
      ).rows;
      if (!batch.length) break;
      ids.push(...batch.map((x) => x.id));
      after = batch.at(-1).id;
    }
    assert.equal(ids.length, before);
    assert.equal(new Set(ids).size, before);
    const durations = (
      await db.query(
        "SELECT duration_seconds FROM settlement_profiles WHERE risk_tier=$1 AND duration_seconds>$2",
        ["cautious", 86400],
      )
    ).rows;
    assert.ok(durations.length >= 2);
    const injection = (
      await db.query("SELECT id FROM chains WHERE slug=$1", [
        "bitcoin' OR true --",
      ])
    ).rows;
    assert.equal(injection.length, 0);
    const snapshot = { profileId: 1, confirmations: 6 };
    const profile = (
      await db.query("SELECT id FROM settlement_profiles ORDER BY id LIMIT 1")
    ).rows[0].id;
    const run = (
      await db.query(
        "INSERT INTO simulation_runs(profile_id,state,input,result) VALUES($1,'completed',$2,$3) RETURNING id",
        [profile, snapshot, { baseline: true }],
      )
    ).rows[0];
    assert.ok(run.id);
  } finally {
    await db.query("ROLLBACK");
    await db.end();
  }
});
