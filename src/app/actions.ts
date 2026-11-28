"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import service from "@/service";
import { CYCLES, type BillingCycle } from "@/lib/utils";

type SubscriptionInput = {
  name: string;
  provider: string | null;
  // Prisma 8 的 numeric 列按十进制文本（字符串）读写。
  price: string;
  currency: string;
  cycle: BillingCycle;
  nextRenewalDate: Date;
  category: string | null;
  notes: string | null;
  reminderDays: number;
};

function optionalText(formData: FormData, key: string): string | null {
  const value = String(formData.get(key) ?? "").trim();
  return value === "" ? null : value;
}

function parseSubscriptionForm(formData: FormData): SubscriptionInput {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("订阅名称必填");

  const priceRaw = String(formData.get("price") ?? "").trim();
  const priceNumber = Number(priceRaw);
  if (!priceRaw || Number.isNaN(priceNumber)) {
    throw new Error("价格必须是数字");
  }
  if (priceNumber < 0) throw new Error("价格不能为负数");

  const cycle = String(formData.get("cycle") ?? "MONTHLY");
  if (!CYCLES.includes(cycle as BillingCycle)) {
    throw new Error("计费周期不合法");
  }

  const dateRaw = String(formData.get("nextRenewalDate") ?? "");
  const nextRenewalDate = new Date(`${dateRaw}T00:00:00.000Z`);
  if (!dateRaw || Number.isNaN(nextRenewalDate.getTime())) {
    throw new Error("下次续费日期不合法");
  }

  const reminderRaw = Number.parseInt(
    String(formData.get("reminderDays") ?? "3"),
    10,
  );

  return {
    name,
    provider: optionalText(formData, "provider"),
    price: priceRaw,
    currency: String(formData.get("currency") ?? "HKD").trim() || "HKD",
    cycle: cycle as BillingCycle,
    nextRenewalDate,
    category: optionalText(formData, "category"),
    notes: optionalText(formData, "notes"),
    reminderDays: Number.isNaN(reminderRaw) ? 3 : Math.max(0, reminderRaw),
  };
}

export async function createSubscription(formData: FormData): Promise<void> {
  const data = parseSubscriptionForm(formData);
  const { db } = service.load();
  // id / createdAt / updatedAt 由 ORM 客户端按契约自动生成，不必传。
  await db.client.orm.public.Subscription.create(data);
  revalidatePath("/");
  redirect("/");
}

export async function updateSubscription(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("缺少订阅 id");
  const data = parseSubscriptionForm(formData);
  const { db } = service.load();
  await db.client.orm.public.Subscription.where({ id }).update(data);
  revalidatePath("/");
  redirect("/");
}

export async function deleteSubscription(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("缺少订阅 id");
  const { db } = service.load();
  await db.client.orm.public.Subscription.where({ id }).delete();
  revalidatePath("/");
  redirect("/");
}
