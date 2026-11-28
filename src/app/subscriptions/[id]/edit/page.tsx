import { notFound } from "next/navigation";
import SubscriptionForm from "@/components/SubscriptionForm";
import { updateSubscription } from "@/app/actions";
import { prisma } from "@/lib/prisma";
import { toDateInputValue } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function EditSubscriptionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sub = await prisma.subscription.findUnique({ where: { id } });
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
          price: sub.price.toString(),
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
