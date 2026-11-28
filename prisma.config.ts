import "dotenv/config";
import { defineConfig as composer } from "@prisma/composer/config";
import { nextjsBuild } from "@prisma/composer/nextjs/control";
import { nodeBuild } from "@prisma/composer/node/control";
import { prismaCloud, prismaState } from "@prisma/composer-prisma-cloud/control";
import { defineConfig as orm, prisma7Schema } from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

// 本文件承担两件事：
// 1) Prisma ORM 8 配置（orm 段）：契约来源仍是原 schema.prisma（prisma7Schema 读取），
//    契约产物（contract.json / contract.d.ts）输出到 src/prisma，migrations 在 migrations/app/。
// 2) Prisma Composer 声明入口（composer 段），供 prisma dev / 部署到 Prisma Compute 时读取
//    （entry 指向 ./module.ts）。
export default definePrismaConfig({
  orm: orm({
    contract: prisma7Schema("prisma/schema.prisma"),
    output: "src/prisma",
    db: { connection: process.env["DATABASE_URL"]! },
  }),
  composer: composer({
    entry: "./module.ts",
    extensions: [prismaCloud(), nodeBuild(), nextjsBuild()],
    state: prismaState(),
  }),
});
