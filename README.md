# prisma-heartbeat

Tiny keep-alive service for the Prisma Postgres `demo` database (Singapore,
project `humble-blue-coyote`). One endpoint, `GET /heartbeat`, writes one row
into a `heartbeat` table and returns the new row id, timestamp, and total row
count as JSON. It exists to keep the Prisma account and database genuinely
active with real usage, well inside the Free tier.

## How it is wired (Prisma Composer)

- `service.ts` declares the `heartbeat` service with an input schema
  (`appDatabaseUrl`, a secret) and exposes raw HTTP.
- `module.ts` is the app root: it declares the `APP_DATABASE_URL` platform
  secret (the existing demo database's connection string; `DATABASE_URL` is
  reserved by Composer) and a public URL on the `prisma.build` hostname.
- `prisma.config.ts` is the deploy config (region `ap-southeast-1`).
- The server (`src/server.ts`) reads the port from `service.port()` and the
  database URL from `service.input().appDatabaseUrl.expose()`. It never reads
  `process.env`.

## Deploy

```bash
npm run build
npx prisma deploy
```

The first deploy creates the project and stops if `APP_DATABASE_URL` has no
value, printing the command to set it:

```bash
npx prisma project env add 'APP_DATABASE_URL=<demo-db-connection-string>' --role production
```

Then deploy again. For deploy on every push, connect the GitHub repo and add
the `prisma/cloud-deploy-action` workflow.

## Verify

```bash
curl "$(npx prisma deploy list --json | jq -r '.[0].url')/heartbeat"
```

Call `/heartbeat` twice: the `total` in the JSON must increase by 1 each time.
