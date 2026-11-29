"use client";

import { useActionState } from "react";
import { resetMemberPassword, type AdminFormState } from "@/app/actions/adminActions";
import { AdminFormFeedback } from "./AdminFormFeedback";
import { adminInputClass, adminSecondaryButtonClass } from "./adminFormStyles";

type Props = { members: { id: number; name: string; groupName: string }[] };

export function PasswordResetForm({ members }: Props) {
  // 폼이 비워질 때 select는 바뀐 defaultValue를 따르지 않는다. 제출할 때마다 번호를 올려 select를 새로 만든다.
  const [state, action, pending] = useActionState(
    async (prev: (AdminFormState & { seq: number }) | undefined, formData: FormData) => ({
      ...(await resetMemberPassword(prev, formData)),
      seq: (prev?.seq ?? 0) + 1,
    }),
    undefined,
  );
  const groups = Map.groupBy(members, (m) => m.groupName);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">사람</span>
        <select
          key={state?.seq ?? 0}
          name="memberId"
          required
          defaultValue={state?.values?.memberId ?? ""}
          className={adminInputClass}
        >
          <option value="" disabled>
            사람 고르기
          </option>
          {[...groups].map(([groupName, list]) => (
            <optgroup key={groupName} label={groupName}>
              {list.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">새 비밀번호 (4자 이상)</span>
        <input
          name="password"
          required
          minLength={4}
          autoComplete="off"
          defaultValue={state?.values?.password}
          className={adminInputClass}
        />
      </label>
      <button type="submit" disabled={pending} className={adminSecondaryButtonClass}>
        {pending ? "초기화하는 중" : "비밀번호 초기화"}
      </button>
      <AdminFormFeedback state={state} />
    </form>
  );
}
