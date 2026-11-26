"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/authActions";

const inputClass =
  "w-full rounded-md border border-fir-line bg-pine px-4 py-3 text-base text-snow placeholder:text-frost/40 focus:border-gilt focus:outline-none";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm text-frost">이름</span>
        <input
          name="name"
          autoComplete="username"
          defaultValue={state?.name}
          placeholder="명단에 있는 이름 그대로"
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
        className="w-full rounded-md bg-gilt py-3 font-semibold text-pine transition-colors hover:bg-gilt-soft disabled:opacity-60"
      >
        {pending ? "확인하는 중" : "들어가기"}
      </button>
    </form>
  );
}
