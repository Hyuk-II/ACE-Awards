"use client";

import { useActionState } from "react";
import { runAssignment } from "@/app/actions/adminActions";
import { AdminFormFeedback } from "./AdminFormFeedback";
import { adminPrimaryButtonClass, adminSecondaryButtonClass } from "./adminFormStyles";

type Props = { currentRound: number; entryCount: number };

export function AssignmentRunForm({ currentRound, entryCount }: Props) {
  const [state, action, pending] = useActionState(runAssignment, undefined);
  const isFirst = currentRound === 0;
  return (
    <form action={action}>
      {entryCount > 0 && (
        <label className="mb-3 flex cursor-pointer items-start gap-3 rounded-md border border-seal/70 px-4 py-3 text-sm text-frost">
          <input
            type="checkbox"
            name="confirmReassign"
            required
            className="mt-1 size-5 shrink-0 accent-seal"
          />
          <span>
            이미 문구 {entryCount}개가 쓰였습니다. 재배정하면 꼭 써야 할 사람이 바뀌고, 이미 쓴 필수
            문구는 자유 작성으로 바뀔 수 있습니다.
          </span>
        </label>
      )}
      <button
        type="submit"
        disabled={pending}
        className={isFirst ? adminPrimaryButtonClass : adminSecondaryButtonClass}
      >
        {pending ? "배정하는 중" : isFirst ? "배정 실행" : "다시 배정"}
      </button>
      <AdminFormFeedback state={state} />
    </form>
  );
}
