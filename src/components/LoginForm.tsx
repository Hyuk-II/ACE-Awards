"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/authActions";

const inputClass =
  "w-full rounded-md border border-dusk-line bg-night px-4 py-3 text-base text-paper placeholder:text-frost/40 focus:border-gilt focus:outline-none";

/** next: 로그인한 뒤 갈 곳 (지금은 "/party"만 받는다) */
export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">이름</span>
        <input
          name="name"
          autoComplete="username"
          defaultValue={state?.name}
          className={inputClass}
          required
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">비밀번호</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          className={inputClass}
          required
        />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-[#f0a49d]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-gilt py-3 font-semibold text-night transition-colors hover:bg-gilt-soft disabled:opacity-60"
      >
        {pending ? "확인 중" : "로그인"}
      </button>
    </form>
  );
}
