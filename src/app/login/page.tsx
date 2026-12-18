import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { isPastClose } from "@/lib/closingTime";
import { readSessionMemberId } from "@/lib/session";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  const next = searchParams.then((p) => (p.next === "party" ? "/party" : undefined));
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12 lg:grid lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-10">
      {/* 마크·ACE·Awards를 한 묶음으로 가운데 정렬. 묶음 자체는 왼쪽 칸에 둔다 */}
      <div className="flex w-fit flex-col items-center">
        <Image
          src="/ace-logo-mark.png"
          alt="학생회 ACE 로고"
          width={480}
          height={372}
          priority
          className="h-auto w-32 lg:w-44"
        />
        {/* 자간(tracking)은 마지막 글자 뒤에도 붙으므로 같은 만큼 오른쪽 여백을 빼서 실제 가운데에 맞춘다 */}
        <h1 className="mt-6 flex flex-col items-center font-serif font-extrabold text-gilt">
          <span className="mr-[-0.2em] text-7xl tracking-[0.2em] lg:text-8xl">ACE</span>
          <span className="mr-[-0.32em] mt-1 text-3xl tracking-[0.32em] lg:text-4xl">Awards</span>
        </h1>
      </div>

      <div className="mt-10 lg:mt-0">
        <Suspense fallback={<LoginForm />}>
          {next.then((n) => (
            <LoginForm next={n} />
          ))}
        </Suspense>
      </div>

      <Suspense>
        {next.then((n) => (
          <RedirectIfSignedIn next={n} />
        ))}
      </Suspense>
    </main>
  );
}

async function RedirectIfSignedIn({ next }: { next?: string }) {
  if ((await readSessionMemberId()) !== null) redirect(next ?? (isPastClose() ? "/" : "/members"));
  return null;
}
