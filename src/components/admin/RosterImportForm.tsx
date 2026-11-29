"use client";

import { useActionState } from "react";
import { importRoster, type AdminFormState } from "@/app/actions/adminActions";
import { AdminFormFeedback } from "./AdminFormFeedback";
import { adminInputClass, adminPrimaryButtonClass } from "./adminFormStyles";

type Props = { groups: { id: number; name: string }[] };

export function RosterImportForm({ groups }: Props) {
  // 폼이 비워질 때 select는 바뀐 defaultValue를 따르지 않는다. 제출할 때마다 번호를 올려 select를 새로 만든다.
  const [state, action, pending] = useActionState(
    async (prev: (AdminFormState & { seq: number }) | undefined, formData: FormData) => ({
      ...(await importRoster(prev, formData)),
      seq: (prev?.seq ?? 0) + 1,
    }),
    undefined,
  );
  const values = state?.values;
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">그룹</span>
        <select
          key={state?.seq ?? 0}
          name="groupId"
          required
          defaultValue={values?.groupId ?? ""}
          className={adminInputClass}
        >
          <option value="" disabled>
            그룹 고르기
          </option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">명단 (한 줄에 한 명)</span>
        <textarea
          name="roster"
          required
          rows={8}
          defaultValue={values?.roster}
          placeholder={"김하늘\n이도윤 4821"}
          className={`${adminInputClass} resize-y font-mono text-sm leading-6`}
        />
        <span className="mt-1 block text-xs text-frost/60">
          이름 뒤에 칸을 띄우고 비밀번호를 쓰면 그 사람만 그 번호를 씁니다. 스프레드시트에서
          이름·번호 두 열을 복사해 붙여도 됩니다. 동명이인은 &quot;김민수(기획)&quot;처럼 구분해
          주세요.
        </span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">공통 초기 비밀번호</span>
        <input
          name="defaultPassword"
          autoComplete="off"
          defaultValue={values?.defaultPassword}
          placeholder="비밀번호를 안 쓴 줄에 적용"
          className={adminInputClass}
        />
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-frost">
        <input
          type="checkbox"
          name="isAdmin"
          defaultChecked={values?.isAdmin === "on"}
          className="size-5 accent-gilt"
        />
        관리자 권한 주기 (회장단)
      </label>
      <button type="submit" disabled={pending} className={adminPrimaryButtonClass}>
        {pending ? "등록하는 중" : "등록"}
      </button>
      <AdminFormFeedback state={state} />
    </form>
  );
}
