import nextjs from "@prisma/composer/nextjs";
import { compute, rawPostgres } from "@prisma/composer-prisma-cloud";

// Prisma Composer 服务声明（格式见 docs/composer/porting-an-app 的 Next.js 一节）：
// - 用 nextjs 构建适配器，appDir 指向项目根目录；要求 next.config.ts 设置 output: "standalone"（已设置）；
// - 数据库依赖声明为 rawPostgres()：平台置备 Prisma Postgres 并把连接信息交给本服务。
//   应用代码本身仍按标准 Prisma ORM 写法从 DATABASE_URL 读连接串，注入方式的待确认点见 README。
export default compute({
  name: "web",
  deps: { db: rawPostgres() },
  build: nextjs({ module: import.meta.url, appDir: ".." }),
});
