import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { readSessionMemberId } from "@/lib/session";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <h1 className="font-serif text-7xl font-extrabold tracking-[0.2em] text-gilt">ACE</h1>
      <p className="mt-4 font-serif text-lg leading-relaxed text-snow">
        한 해 동안 곁에 있던 사람에게
        <br />
        상장 하나씩 써 주세요.
      </p>
      <p className="mt-2 text-sm text-frost/70">누가 썼는지는 받는 사람에게 보이지 않습니다.</p>

      <div className="mt-10">
        <LoginForm />
      </div>
      <p className="mt-6 text-sm text-frost/60">
        처음 비밀번호는 회장단이 단톡방에 알려 준 번호입니다.
      </p>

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
