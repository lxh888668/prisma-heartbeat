import { appRoot } from "@prisma/composer";
import { publicUrl, variable } from "@prisma/composer-prisma-cloud";
import heartbeat from "./service.ts";

export default appRoot("prisma-heartbeat", ({ provision }) => {
  // The existing demo Prisma Postgres database, kept outside the app.
  // DATABASE_URL is reserved by Composer, so the secret is APP_DATABASE_URL.
  // Set its value on Prisma Compute with:
  //   npx prisma project env add 'APP_DATABASE_URL=<demo-db-url>' --role production
  const appDatabaseUrl = provision(variable.secret({ name: "APP_DATABASE_URL" }));
  const svc = provision(heartbeat, { input: { appDatabaseUrl } });
  provision(publicUrl({ id: "site", url: publicUrl.prismaBuild(), target: svc.http }));
});
