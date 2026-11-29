import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { readSessionMemberId } from "@/lib/session";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-10">
      <div>
        <Image
          src="/ace-logo-mark.png"
          alt="학생회 ACE 로고"
          width={480}
          height={372}
          priority
          className="h-auto w-32 lg:w-44"
        />
        <h1 className="mt-6 font-serif font-extrabold text-gilt">
          <span className="block text-7xl tracking-[0.2em] lg:text-8xl">ACE</span>
          <span className="mt-1 block text-3xl tracking-[0.32em] lg:text-4xl">Awards</span>
        </h1>
      </div>

      <div className="mt-10 lg:mt-0">
        <LoginForm />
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
