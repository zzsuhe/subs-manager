"use client";

import { deleteSubscription } from "@/app/actions";

export default function DeleteButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <form
      action={deleteSubscription}
      onSubmit={(event) => {
        if (!window.confirm(`确定要删除订阅「${name}」吗？此操作不可恢复。`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="btn btn-danger">
        删除
      </button>
    </form>
  );
}
