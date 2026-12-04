"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePassword } from "@/app/actions/authActions";

const inputClass =
  "w-full rounded-md border border-dusk-line bg-night px-4 py-3 text-base text-paper focus:border-gilt focus:outline-none";

export function PasswordChangeForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">지금 비밀번호</span>
        <input
          name="current"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">새 비밀번호 (4자 이상)</span>
        <input
          name="next"
          type="password"
          autoComplete="new-password"
          minLength={4}
          required
          className={inputClass}
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">새 비밀번호 한 번 더</span>
        <input
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={4}
          required
          className={inputClass}
        />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-[#f0a49d]">
          {state.error}
        </p>
      )}
      <div className="flex items-center gap-5 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-md bg-gilt py-3 font-semibold text-night hover:bg-gilt-soft disabled:opacity-60 sm:flex-none sm:px-10"
        >
          {pending ? "바꾸는 중" : "비밀번호 바꾸기"}
        </button>
        <Link
          href="/members"
          className="py-3 text-sm text-frost/80 underline-offset-4 hover:underline"
        >
          돌아가기
        </Link>
      </div>
    </form>
  );
}
