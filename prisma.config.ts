import "dotenv/config";
import { defineConfig, env } from "prisma/config";
import { defineConfig as composer } from "@prisma/composer/config";
import { nextjsBuild } from "@prisma/composer/nextjs/control";
import { nodeBuild } from "@prisma/composer/node/control";
import { prismaCloud, prismaState } from "@prisma/composer-prisma-cloud/control";

// 本文件同时承担两件事：
// 1) Prisma ORM 配置（schema / migrations / datasource），供 prisma CLI 本地命令使用；
// 2) Prisma Composer 声明入口（composer 段），供部署到 Prisma Compute 时读取（entry 指向 ./module.ts）。
//
// 与官方文档示例的差异（部署前请看 README「部署前待确认点」第 3 条）：
// 文档示例用 `definePrismaConfig`（来自 "prisma/config"，Prisma 8 线的导出）包裹整个配置；
// 本项目锁定的 prisma 7.10.1 只有 `defineConfig`，且其 PrismaConfig 类型尚无 composer 字段，
// 故 composer 段以 @ts-expect-error 标注放入。已实测：prisma 7.10.1 CLI 能正常解析本文件
// （validate 通过，CLI 忽略 composer 段）；将来把 prisma CLI 升到文档对应的版本线后，
// 应改回 definePrismaConfig 并去掉 @ts-expect-error。
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
  // @ts-expect-error Prisma 7 的 PrismaConfig 类型尚无 composer 字段（见文件顶部说明）
  composer: composer({
    entry: "./module.ts",
    extensions: [prismaCloud(), nodeBuild(), nextjsBuild()],
    state: prismaState(),
  }),
});
