import pg from "pg";
try {
  process.loadEnvFile(".env");
} catch {}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
try {
  const result = await db.query(
    "DELETE FROM simulation_runs WHERE created_at<now()-interval '30 days'",
  );
  console.log(`Expired scenarios removed: ${result.rowCount}`);
} finally {
  await db.end();
}
