import nextjs from "@prisma/composer/nextjs";
import { compute } from "@prisma/composer-prisma-cloud";
import { postgres } from "@prisma/composer-prisma-cloud/orm";
import { subsData } from "./prisma/data";

// Prisma Composer 服务声明：
// - 用 nextjs 构建适配器，appDir 指向项目根目录；next.config.ts 已设置 output: "standalone"；
// - 数据库依赖声明为 postgres(subsData)：平台置备 Prisma Postgres，并按数据契约
//   提供类型化的 Prisma ORM 8 客户端（service.load().db.client）。
//   应用代码不再从 DATABASE_URL 读连接串，连接信息由服务依赖注入。
export default compute({
  name: "web",
  deps: { db: postgres(subsData) },
  build: nextjs({ module: import.meta.url, appDir: ".." }),
});
