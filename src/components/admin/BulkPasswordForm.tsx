"use client";

import { useActionState } from "react";
import { setPasswordsInBulk } from "@/app/actions/adminActions";
import { AdminFormFeedback } from "./AdminFormFeedback";
import { adminInputClass, adminPrimaryButtonClass } from "./adminFormStyles";

/** "이름 비밀번호" 줄을 붙여넣어 여러 사람의 비밀번호를 한 번에 정하는 폼 */
export function BulkPasswordForm() {
  const [state, action, pending] = useActionState(setPasswordsInBulk, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">이름 비밀번호 (한 줄에 한 명)</span>
        <textarea
          name="lines"
          rows={8}
          required
          defaultValue={state?.values?.lines}
          placeholder={"홍길동 2023123456\n김철수(기획) 2024111111"}
          className={`${adminInputClass} font-mono text-sm leading-6`}
        />
      </label>
      <button type="submit" disabled={pending} className={adminPrimaryButtonClass}>
        {pending ? "바꾸는 중" : "비밀번호 한 번에 바꾸기"}
      </button>
      <AdminFormFeedback state={state} />
    </form>
  );
}
