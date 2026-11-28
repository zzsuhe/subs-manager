import { dataContract } from "@prisma/composer-prisma-cloud/orm";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

// 数据契约：由 `prisma contract emit` 从 prisma/schema.prisma（prisma7Schema 读取）生成，
// 契约产物（contract.json / contract.d.ts）提交在版本库里。服务声明（src/service.ts）
// 的依赖端与 module.ts 的置备端共用这一个值。
export const subsData = dataContract<Contract>(contractJson);
