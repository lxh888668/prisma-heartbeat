import http from "node:http";
import { Pool } from "pg";
import service from "../service.ts";

// All configuration arrives through the Composer service node:
// the database URL is the APP_DATABASE_URL platform secret (input),
// the port is the reserved service port. No process.env reads.
const input = service.input();
const dbUrl = input.appDatabaseUrl.expose();
const port = service.port();

const pool = new Pool({ connectionString: dbUrl, max: 2, idleTimeoutMillis: 10000 });

async function heartbeat(): Promise<{ id: number; ts: string; total: number }> {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS heartbeat (
      id SERIAL PRIMARY KEY,
      ts TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      note TEXT NOT NULL DEFAULT 'beat'
    )`,
  );
  const inserted = await pool.query(
    `INSERT INTO heartbeat (note) VALUES ('beat') RETURNING id, ts`,
  );
  const counted = await pool.query(`SELECT COUNT(*)::int AS total FROM heartbeat`);
  return {
    id: inserted.rows[0].id as number,
    ts: (inserted.rows[0].ts as Date).toISOString(),
    total: counted.rows[0].total as number,
  };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  res.setHeader("content-type", "application/json");
  if (url.pathname === "/heartbeat") {
    try {
      const row = await heartbeat();
      res.writeHead(200);
      res.end(JSON.stringify({ ok: true, ...row, now: new Date().toISOString() }));
    } catch (err) {
      res.writeHead(500);
      res.end(
        JSON.stringify({
          ok: false,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
    }
    return;
  }
  res.writeHead(200);
  res.end(
    JSON.stringify({
      ok: true,
      service: "prisma-heartbeat",
      now: new Date().toISOString(),
    }),
  );
});

server.listen(port, "0.0.0.0", () => {
  console.log(`prisma-heartbeat listening on 0.0.0.0:${port}`);
});
