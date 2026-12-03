import node from "@prisma/composer/node";
import { rawHttpContract } from "@prisma/composer/http";
import { compute, rawPostgres } from "@prisma/composer-prisma-cloud";

export default compute({
  name: "heartbeat",
  deps: { db: rawPostgres() },
  build: node({ module: import.meta.url, entry: "./dist/server.mjs" }),
  expose: { http: rawHttpContract },
});
