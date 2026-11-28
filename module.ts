import { appRoot } from "@prisma/composer";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import { subsData } from "./src/prisma/data.ts";
import webService from "./src/service.ts";

// Prisma Composer 应用根（appRoot）：整个应用 = 一个 Next.js 服务 + 一个 Prisma Postgres 数据库。
// 数据库由应用根置备（provision，按 src/prisma/data.ts 里的数据契约做 ORM 类型化），
// 再作为依赖注入给 web 服务（与 src/service.ts 中的 deps 对应）。
export default appRoot("subs-manager", ({ provision }) => {
  const db = provision(
    postgres({
      name: "database",
      contract: subsData,
      config: "./prisma.config.ts",
    }),
  );
  provision(webService, { deps: { db } });
});
