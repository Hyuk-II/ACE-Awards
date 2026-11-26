"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveEntry } from "@/app/actions/entryActions";

type Candidate = { id: number; name: string; groupName: string };

type Props = {
  /** 대상이 정해져 있으면(필수 배정 또는 고치기) 이름을 고정해서 보여준다 */
  fixedTarget?: { id: number; name: string; groupName: string; required: boolean };
  /** 자유 작성일 때 고를 수 있는 사람들 */
  candidates?: Candidate[];
  initial?: { awardTitle: string; reason: string };
};

const fieldClass =
  "w-full rounded-md border border-ink/20 bg-white px-4 py-3 text-ink placeholder:text-ink/35 focus:border-gilt focus:outline-none focus:ring-2 focus:ring-gilt/30";

export function AwardEntryForm({ fixedTarget, candidates = [], initial }: Props) {
  const [state, action, pending] = useActionState(saveEntry, undefined);
  const groups = Map.groupBy(candidates, (c) => c.groupName);

  return (
    <form action={action}>
      <div className="award-card space-y-6 rounded-lg px-5 py-6 sm:px-8 sm:py-8">
        <div>
          <span className="block text-sm font-semibold text-ink/70">받는 사람</span>
          {fixedTarget ? (
            <>
              <input type="hidden" name="targetId" value={fixedTarget.id} />
              <p className="mt-1 font-serif text-2xl font-extrabold">
                {fixedTarget.name}
                <span className="ml-2 font-sans text-sm font-normal text-ink/60">
                  {fixedTarget.groupName}
                  {fixedTarget.required && ", 꼭 써야 할 사람"}
                </span>
              </p>
            </>
          ) : (
            <select
              name="targetId"
              required
              defaultValue=""
              aria-label="받는 사람"
              className={`${fieldClass} mt-2 font-serif text-lg font-extrabold`}
            >
              <option value="" disabled>
                받을 사람 고르기
              </option>
              {[...groups].map(([groupName, members]) => (
                <optgroup key={groupName} label={groupName}>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </div>

        <label className="block">
          <span className="block text-sm font-semibold text-ink/70">상 이름</span>
          <input
            name="awardTitle"
            defaultValue={initial?.awardTitle}
            maxLength={40}
            required
            placeholder="예: 새벽 단톡 응답상"
            className={`${fieldClass} mt-2 font-serif text-lg font-extrabold sm:text-xl placeholder:font-normal`}
          />
        </label>

        <label className="block">
          <span className="block text-sm font-semibold text-ink/70">이유</span>
          <textarea
            name="reason"
            defaultValue={initial?.reason}
            maxLength={500}
            required
            rows={5}
            placeholder="예: 축제 전날 밤샘키트 포장을 혼자 다 함"
            className={`${fieldClass} mt-2 resize-y font-serif text-base leading-7`}
          />
          <span className="mt-1 block text-xs text-ink/50">
            받는 사람의 상장에 그대로 들어갑니다. 누가 썼는지는 보이지 않습니다.
          </span>
        </label>
      </div>

      {state?.error && (
        <p role="alert" className="mt-4 text-sm text-[#f0a49d]">
          {state.error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-5">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-md bg-gilt py-3 font-semibold text-pine hover:bg-gilt-soft disabled:opacity-60 sm:flex-none sm:px-10"
        >
          {pending ? "저장하는 중" : "저장"}
        </button>
        <Link href="/me" className="py-3 text-sm text-frost/80 underline-offset-4 hover:underline">
          돌아가기
        </Link>
      </div>
    </form>
  );
}
