import { module } from "@prisma/composer";
import { rawPostgres } from "@prisma/composer-prisma-cloud";
import webService from "./src/service.ts";

// Prisma Composer 根模块：整个应用 = 一个 Next.js 服务 + 一个 Prisma Postgres 数据库。
// 数据库由模块置备（provision），再作为依赖注入给 web 服务（与 service.ts 中的 deps 对应）。
export default module("subs-manager", ({ provision }) => {
  const db = provision(rawPostgres({ name: "database" }));
  provision(webService, { deps: { db } });
});
