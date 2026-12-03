import { appRoot } from "@prisma/composer";
import { publicUrl, rawPostgres } from "@prisma/composer-prisma-cloud";
import heartbeat from "./service.ts";

export default appRoot("prisma-heartbeat", ({ provision }) => {
  const db = provision(rawPostgres({ name: "db" }));
  const svc = provision(heartbeat, { deps: { db } });
  provision(publicUrl({ id: "site", url: publicUrl.prismaBuild(), target: svc.http }));
});
