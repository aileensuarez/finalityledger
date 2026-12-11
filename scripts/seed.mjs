import pg from "pg";
import { readFile } from "node:fs/promises";
try { process.loadEnvFile(".env"); } catch { /* use the service environment */ }
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  await db.query("BEGIN");
  await db.query("SELECT pg_advisory_xact_lock(hashtext('finality-seed'))");
  await db.query(await readFile("core/backend/db/seed.sql", "utf8"));
  await db.query("COMMIT");
  console.log("FinalityLedger sample atlas seeded.");
} catch (e) {
  await db.query("ROLLBACK");
  throw e;
} finally {
  await db.end();
}
