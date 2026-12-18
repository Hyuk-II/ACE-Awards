import Link from "next/link";
import { Suspense } from "react";
import { CeremonySky } from "@/components/ceremony/CeremonySky";
import { listCeremonyGroups } from "@/lib/ceremonyQueries";

// 상장 보기: 예전 메인의 3차원 별 공간. 국 별 → 사람 이름을 누르면 상장이 겹쳐 뜬다 (DECISIONS.md 2026-12-18).
// 로그인 없이 보인다. 위 막대는 별 공간 위(z-10)에 놓이고, data-sky-top 아래부터 국 별을 놓는다.

export default function AwardsSkyPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 md:px-8">
      <header className="relative z-10 flex items-center justify-between py-2">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center text-sm text-frost/70 hover:text-gilt-soft"
        >
          ← 시상식
        </Link>
        <h1 className="mr-[-0.25em] font-serif text-lg font-extrabold tracking-[0.25em] text-gilt">
          상장 보기
        </h1>
        <span className="w-14" aria-hidden />
      </header>
      <div data-sky-top aria-hidden />
      <Suspense fallback={null}>
        <Sky />
      </Suspense>
    </main>
  );
}

async function Sky() {
  return <CeremonySky groups={await listCeremonyGroups()} />;
}
