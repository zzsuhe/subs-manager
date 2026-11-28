import SubscriptionForm from "@/components/SubscriptionForm";
import { createSubscription } from "@/app/actions";

export default function NewSubscriptionPage() {
  return (
    <>
      <h1>新增订阅</h1>
      <SubscriptionForm action={createSubscription} submitLabel="创建订阅" />
    </>
  );
}
