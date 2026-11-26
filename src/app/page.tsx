import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { readSessionMemberId } from "@/lib/session";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-10">
      <div>
        <h1 className="font-serif font-extrabold text-gilt">
          <span className="block text-7xl tracking-[0.2em] lg:text-8xl">ACE</span>
          <span className="mt-1 block text-3xl tracking-[0.32em] lg:text-4xl">Awards</span>
        </h1>
        <p className="mt-4 font-serif text-lg leading-relaxed text-snow lg:mt-8 lg:text-xl">
          한 해 동안 곁에 있던 사람에게
          <br />상 이름과 이유를 적어 주세요.
        </p>
        <p className="mt-2 text-sm text-frost/70">누가 썼는지는 받는 사람에게 보이지 않습니다.</p>
      </div>

      <div className="mt-10 lg:mt-0">
        <LoginForm />
        <p className="mt-6 text-sm text-frost/60">
          처음 비밀번호는 회장단이 단톡방에 알려 준 번호입니다.
        </p>
      </div>

      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
    </main>
  );
}

async function RedirectIfSignedIn() {
  if ((await readSessionMemberId()) !== null) redirect("/me");
  return null;
}
