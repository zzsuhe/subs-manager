import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prisma Client 单例（避免开发模式热重载时重复创建连接池）
// Prisma 7 起连接数据库需要 driver adapter，这里用官方的 PostgreSQL adapter，
// 连接串来自环境变量 DATABASE_URL（本地 .env 或部署平台注入）。
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL ?? "",
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
