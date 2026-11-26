"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveEntry } from "@/app/actions/entryActions";
import { AWARD_DATE_LABEL, AWARD_ISSUER } from "@/lib/eventInfo";

type Candidate = { id: number; name: string; groupName: string };

type Props = {
  /** 대상이 정해져 있으면(필수 배정 또는 고치기) 이름을 고정해서 보여준다 */
  fixedTarget?: { id: number; name: string; required: boolean };
  /** 자유 작성일 때 고를 수 있는 사람들 */
  candidates?: Candidate[];
  initial?: { awardTitle: string; reason: string };
};

export function CertificateForm({ fixedTarget, candidates = [], initial }: Props) {
  const [state, action, pending] = useActionState(saveEntry, undefined);

  const groups = Map.groupBy(candidates, (c) => c.groupName);

  return (
    <form action={action}>
      <div className="certificate rounded-sm px-7 pb-9 pt-10 text-center">
        <p className="font-serif text-4xl font-extrabold tracking-[0.6em] pl-[0.6em]">상장</p>

        <label className="mt-8 block">
          <span className="sr-only">상 이름</span>
          <input
            name="awardTitle"
            defaultValue={initial?.awardTitle}
            maxLength={40}
            required
            placeholder="새벽 3시 단톡 응답상"
            className="w-full border-b border-gilt bg-transparent pb-1 text-center font-serif text-2xl font-extrabold placeholder:font-normal placeholder:text-ink/30 focus:border-ink focus:outline-none"
          />
        </label>

        <div className="mt-6 flex items-baseline justify-center gap-3 font-serif">
          <span className="text-sm text-ink/60">성명</span>
          {fixedTarget ? (
            <>
              <input type="hidden" name="targetId" value={fixedTarget.id} />
              <span className="text-xl font-extrabold">{fixedTarget.name}</span>
            </>
          ) : (
            <select
              name="targetId"
              required
              defaultValue=""
              className="border-b border-gilt bg-transparent pb-1 font-serif text-lg font-extrabold focus:border-ink focus:outline-none"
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

        <label className="mt-8 block text-left">
          <span className="font-serif text-[15px]">위 사람은</span>
          <textarea
            name="reason"
            defaultValue={initial?.reason}
            maxLength={500}
            required
            rows={5}
            placeholder="축제 전날 밤샘키트 포장을 혼자 다 하였기에"
            className="mt-2 w-full resize-none bg-[repeating-linear-gradient(transparent,transparent_31px,rgb(200_160_75/0.45)_31px,rgb(200_160_75/0.45)_32px)] font-serif text-[16px] leading-8 placeholder:text-ink/30 focus:bg-gilt/10 focus:outline-none"
          />
          <span className="block font-serif text-[15px]">이에 이 상장을 드립니다.</span>
        </label>

        <p className="mt-10 font-serif text-sm">{AWARD_DATE_LABEL}</p>
        <p className="mt-2 font-serif text-base font-extrabold tracking-wider">{AWARD_ISSUER}</p>
      </div>

      {fixedTarget?.required && (
        <p className="mt-4 text-sm text-frost/70">{fixedTarget.name} 님은 꼭 써야 할 사람입니다.</p>
      )}
      {state?.error && (
        <p role="alert" className="mt-4 text-sm text-[#f0a49d]">
          {state.error}
        </p>
      )}

      <div className="mt-6 flex items-center gap-5">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-md bg-gilt py-3 font-semibold text-pine hover:bg-gilt-soft disabled:opacity-60"
        >
          {pending ? "저장하는 중" : "상장 저장"}
        </button>
        <Link href="/me" className="text-sm text-frost/80 underline-offset-4 hover:underline">
          돌아가기
        </Link>
      </div>
    </form>
  );
}
