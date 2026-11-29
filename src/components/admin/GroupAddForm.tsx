"use client";

import { useActionState } from "react";
import { addGroup } from "@/app/actions/adminActions";
import { AdminFormFeedback } from "./AdminFormFeedback";
import { adminInputClass, adminSecondaryButtonClass } from "./adminFormStyles";

export function GroupAddForm() {
  const [state, action, pending] = useActionState(addGroup, undefined);
  return (
    <form action={action}>
      <div className="flex gap-2">
        <input
          name="name"
          required
          aria-label="새 그룹 이름"
          defaultValue={state?.values?.name}
          placeholder="새 그룹 이름 (예: 기획국)"
          className={`${adminInputClass} min-w-0 flex-1`}
        />
        <button
          type="submit"
          disabled={pending}
          className={`${adminSecondaryButtonClass} shrink-0`}
        >
          추가
        </button>
      </div>
      <AdminFormFeedback state={state} />
    </form>
  );
}
