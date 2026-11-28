import type { NextConfig } from "next";

// output: "standalone" 是 Prisma Compute 的 nextjs 构建适配器要求（见 docs/composer/porting-an-app）
const nextConfig: NextConfig = {
  output: "standalone",
};

export default nextConfig;
