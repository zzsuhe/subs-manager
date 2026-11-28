import { notFound } from "next/navigation";
import SubscriptionForm from "@/components/SubscriptionForm";
import { updateSubscription } from "@/app/actions";
import service from "@/service";
import { toDateInputValue } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EditSubscriptionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // service.load() 自带缓存，在请求内调用是安全的（构建时不执行）。
  const { db } = service.load();
  const sub = await db.client.orm.public.Subscription.first({ id });
  if (!sub) notFound();

  return (
    <>
      <h1>编辑订阅</h1>
      <SubscriptionForm
        action={updateSubscription}
        submitLabel="保存修改"
        initial={{
          id: sub.id,
          name: sub.name,
          provider: sub.provider ?? "",
          price: sub.price,
          currency: sub.currency,
          cycle: sub.cycle,
          nextRenewalDate: toDateInputValue(sub.nextRenewalDate),
          category: sub.category ?? "",
          notes: sub.notes ?? "",
          reminderDays: sub.reminderDays,
        }}
      />
    </>
  );
}
