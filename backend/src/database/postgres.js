import pg from "pg";
import { readFileSync } from "node:fs";

export async function openPostgres(connectionString) {
  const url = new URL(connectionString);
  if (!["postgres:", "postgresql:"].includes(url.protocol))
    throw new Error("DATABASE_URL deve apontar para PostgreSQL.");
  url.searchParams.set("sslmode", "verify-full");
  const pool = new pg.Pool({
    connectionString: url.href,
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
    statement_timeout: 15000,
    enableChannelBinding: true,
  });
  pool.on("error", (error) =>
    console.error(
      "Conexão PostgreSQL interrompida:",
      error.code || "CONEXAO_INDISPONIVEL",
    ),
  );
  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(830008)");
      await client.query(
        "CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL)",
      );
      const applied = await client.query(
        "SELECT version FROM schema_migrations WHERE version = 1",
      );
      if (!applied.rowCount) {
        await client.query(
          readFileSync(
            new URL("./migrations/001-postgres.sql", import.meta.url),
            "utf8",
          ),
        );
        await client.query(
          "INSERT INTO schema_migrations(version, applied_at) VALUES (1, NOW())",
        );
      }
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    await pool.end();
    throw error;
  }
  return {
    kind: "postgresql",
    query: (text, values) => pool.query(text, values),
    health: () => pool.query("SELECT version FROM schema_migrations LIMIT 1"),
    close: () => pool.end(),
  };
}
