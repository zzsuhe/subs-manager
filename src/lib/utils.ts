// 与数据契约（src/prisma/contract.d.ts）里 BillingCycle 值集的成员一致。
export type BillingCycle = "MONTHLY" | "YEARLY" | "WEEKLY" | "ONE_TIME";

export const CYCLES: BillingCycle[] = [
  "MONTHLY",
  "YEARLY",
  "WEEKLY",
  "ONE_TIME",
];

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  MONTHLY: "每月",
  YEARLY: "每年",
  WEEKLY: "每周",
  ONE_TIME: "一次性",
};

export const CURRENCIES = ["HKD", "USD", "CNY", "JPY", "EUR", "GBP"];

/** 距续费日还有多少天（按 UTC 日期比较，只看年月日，不看时分秒）。负数 = 已过期。 */
export function daysUntilRenewal(nextRenewalDate: Date, now = new Date()): number {
  const dayMs = 86_400_000;
  const startOfDayUTC = (d: Date) =>
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return Math.round(
    (startOfDayUTC(nextRenewalDate) - startOfDayUTC(now)) / dayMs,
  );
}

/** 把任意周期的价格折算成「每月金额」，用于首页的本月预计支出汇总。一次性订阅不计入。 */
export function monthlyEquivalent(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case "MONTHLY":
      return price;
    case "YEARLY":
      return price / 12;
    case "WEEKLY":
      return (price * 52) / 12;
    case "ONE_TIME":
      return 0;
  }
}

/** Date -> 表单 date 输入框需要的 yyyy-mm-dd（UTC） */
export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}
