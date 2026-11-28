# subs-manager 订阅管理

一个练手用的个人订阅管理小应用：记录订阅的续费日期、价格与周期，首页按续费日期排序并高亮即将到期/已过期的订阅，顶部汇总订阅总数与本月预计支出。单用户、无登录系统。

## 技术栈

- **Next.js 16**（App Router）+ **TypeScript**
- **Prisma ORM 7** + **PostgreSQL**（目标数据库为 Prisma Postgres）
- CRUD 用 **Server Actions** 实现（`src/app/actions.ts`）
- 已按官方文档准备 **Prisma Composer** 声明文件，目标部署到 **Prisma Compute**

## 本地运行

前置：Node.js 22.18+ / 24.11+、一个可用的 PostgreSQL（本机安装、或 Prisma Postgres 的连接串）。

```bash
cp .env.example .env   # 把 DATABASE_URL 改成你自己的数据库连接串
npm install
npx prisma migrate dev # 按 prisma/schema.prisma 建表
npm run dev            # 打开 http://localhost:3000
```

其他常用命令：

```bash
npm run build          # 生产构建（先 prisma generate 再 next build）
npm run typecheck      # tsc --noEmit 全量类型检查
npx prisma studio      # 图形化查看/编辑数据库数据
```

## 目录结构

```
├── prisma/
│   └── schema.prisma        # 数据模型（Subscription）
├── prisma.config.ts         # Prisma 配置：datasource + Composer 声明入口（部署用）
├── module.ts                # Composer 根模块：声明应用并置备 Postgres 资源
├── src/
│   ├── service.ts           # Composer 服务声明（Next.js 适配器 + rawPostgres 依赖）
│   ├── app/
│   │   ├── page.tsx         # 首页：汇总 + 订阅列表（按续费日期升序）
│   │   ├── actions.ts       # Server Actions：新增/编辑/删除
│   │   ├── layout.tsx
│   │   └── subscriptions/
│   │       ├── new/page.tsx         # 新增订阅表单
│   │       └── [id]/edit/page.tsx   # 编辑订阅表单
│   ├── components/
│   │   ├── SubscriptionForm.tsx     # 新增/编辑共用表单
│   │   └── DeleteButton.tsx         # 删除按钮（带 confirm 确认）
│   ├── lib/
│   │   ├── prisma.ts        # Prisma Client 单例（adapter-pg）
│   │   └── utils.ts         # 日期/周期折算等工具
│   └── generated/prisma/    # prisma generate 产物（已 gitignore）
└── .env.example             # DATABASE_URL 占位示例
```

## 功能说明

- 首页列表按下次续费日期升序；距续费天数按 UTC 日期计算（只看年月日）。
- 高亮规则：已过期红色；距续费天数 ≤ 该订阅的 `reminderDays`（默认 3 天）时黄色提示。
- 本月预计支出：按周期折算月均金额（年付 ÷12、周付 ×52÷12；一次性订阅不计入）。不同币种只是简单相加，仅供参考。
- 表单校验在 Server Action 里做（名称必填、价格须为非负数字、日期须合法），校验失败会抛错页——练手项目未做友好的错误回显。

## 部署到 Prisma Compute

本仓库已按官方文档（[Deploy your first app](https://www.prisma.io/docs/prisma-compute/deploy)、[Port an existing app](https://www.prisma.io/docs/composer/porting-an-app)、[Databases](https://www.prisma.io/docs/composer/databases)）写好 Composer 声明：

- `src/service.ts`：用 `compute()` 声明 `web` 服务，构建适配器用 `nextjs`（要求 `next.config.ts` 里 `output: "standalone"`，已设置），数据库依赖声明为 `deps: { db: rawPostgres() }`；
- `module.ts`：根模块 `subs-manager`，`provision(rawPostgres({ name: "database" }))` 置备数据库并注入给 web 服务；
- `prisma.config.ts`：`composer` 段以 `./module.ts` 为 entry，extensions 为 `prismaCloud()` + `nodeBuild()` + `nextjsBuild()`，state 用 `prismaState()`。

部署方式（两条路，二选一）：

1. **控制台连 GitHub（推荐先走这条）**：把本仓库推到 GitHub → 在 Prisma Console 新建项目 → Deploy from GitHub → 安装 Prisma GitHub App 并选择本仓库 → 选择区域（新加坡 Asia Pacific (Singapore)）后部署。
2. **CLI**：`npx prisma auth login` 登录后，先 `npm run build`，再 `npx prisma deploy`（部署到 production；`--environment <name>` 可部署预览分支）。

### 部署前待确认点（重要）

以下是写代码时无法从文档完全敲定、首次部署联调时要逐项验证的点，不要当成已确认的事实：

1. **数据库连接串注入方式**：本应用代码读的是 `process.env.DATABASE_URL`（标准 Prisma ORM 写法）。Composer 的 `rawPostgres()` 依赖在文档里是通过 `service.load()` 拿到 `db.url` 的——Next.js standalone 服务在 Compute 上运行时，平台是否自动把 `db.url` 注入为 `DATABASE_URL` 环境变量，文档未明说。首次部署后先看应用日志/数据库连接是否成功；若没有自动注入，需要改成在页面/Server Action 中调用 `service.load()`（文档要求这类页面加 `export const dynamic = 'force-dynamic'`，首页与编辑页已设置）再构建 Prisma Client。
2. **数据库迁移由谁执行**：`rawPostgres()` 不带托管迁移（带托管迁移的是另一套 `postgres()` ORM data contract 工作流：`contract.prisma` + `contract emit` + `migration plan`，与本项目经典的 `schema.prisma` + `prisma migrate dev` 流程不同，本项目未采用）。首次部署后，需要对 Prisma Postgres 的连接串手动执行一次 `npx prisma migrate deploy`（或 `migrate dev`）把 `Subscription` 表建出来，再验证应用。
3. **prisma CLI 版本搭配**：本项目把 `prisma` / `@prisma/client` 锁定在 7.10.1（当前稳定线）；npm 上 `prisma@latest` 已是 8.0.0 RC，Composer 文档与 `@prisma/composer*` 0.40.0 是按新线写的（`@prisma/composer-prisma-cloud` 依赖 `@prisma/orm-postgres` 8.0.0-rc）。具体差异已实测确认：文档示例的 `definePrismaConfig` 在 7.10.1 里不存在（只有 `defineConfig`），且 7.10.1 的 `PrismaConfig` 类型没有 `composer` 字段——`prisma.config.ts` 已按 7.10.1 的现实写好（`defineConfig` 包裹 + composer 段加 `@ts-expect-error`），且实测 7.10.1 CLI 能正常解析该文件（validate 通过，它会忽略 composer 段）。若 `npx prisma deploy` 在 7.10.1 CLI 下不可用，部署时按文档改用 `npx prisma@latest deploy`，或把 CLI 升到 latest 后再部署（升级后把 `prisma.config.ts` 改回 `definePrismaConfig` 并去掉 `@ts-expect-error`）；声明文件其余格式已按当前文档写好。
4. **区域**：`prismaCloud()` 未写死 region（文档允许省略）。CLI 部署时用 `PRISMA_REGION` 指定，或部署前在 `prisma.config.ts` 里给 `prismaCloud({ region: "..." })` 填上目标区域标识（新加坡区的确切标识以 Console 为准）；控制台部署则在界面里选区。
5. **免费额度**：Prisma 免费档（官方价格页，2026-11 查）：Postgres 每月 200,000 次操作、2 GB 存储、无备份；Compute 每月 1M 请求、4 小时活跃 CPU、10 GB 出站流量。本应用是低频个人工具，量级足够；注意免费档数据库没有备份，重要数据请自行导出。

## 构建验证记录

2026-11-28 在 Node v24.22.1 / npm 10.9.4 下实测（依赖版本：next 16.4.6、prisma 与 @prisma/client 7.10.1、@prisma/composer 与 @prisma/composer-prisma-cloud 0.40.0）：

- `npm install` ✅（397 个包；注：搭建环境的网络连官方 npm 源与 Prisma 引擎 CDN 多次重置，最终加 `--registry=https://registry.npmmirror.com` 与 `PRISMA_ENGINES_MIRROR=https://registry.npmmirror.com/-/binary/prisma` 才装通——这是搭建环境的网络问题，与项目本身无关，一般网络下直接 `npm install` 即可）
- `npx prisma validate` ✅（schema 合法；且证实 7.10.1 CLI 能解析带 composer 段的 prisma.config.ts）
- `npx prisma generate` ✅（Prisma Client 生成到 `src/generated/prisma`）
- `npx tsc --noEmit` ✅（全仓零类型错误，含 module.ts / src/service.ts / prisma.config.ts）
- `npm run build` ✅（路由：`/` 与 `/subscriptions/[id]/edit` 为动态渲染 ƒ，`/subscriptions/new` 为静态 ○；两个动态页都设了 `force-dynamic`，构建过程未连数据库）

未验证的部分（需要真实数据库/账号，本地搭建环境没有）：`prisma migrate dev` 实际建表、页面连真库的增删改查、以及 `prisma dev` / `prisma deploy` 的实际部署——见上面「部署前待确认点」。
