import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { listCeremonyGroups } from "@/lib/ceremonyQueries";
import { CEREMONY_YEAR } from "@/lib/certificateText";

// 시상식 첫 화면. 로그인 없이 보인다 (DECISIONS.md 2026-12-18).
// "상장 보기"를 누르면 별 화면(/awards)에서 국 → 사람을 골라 상장을 본다.

export default function CeremonyHomePage() {
  return (
    <main className="min-h-dvh">
      <section className="ceremony-stage relative flex min-h-[88svh] flex-col items-center justify-center px-6 pb-16 pt-20 text-center">
        <div className="ceremony-floor absolute inset-0 -z-10" aria-hidden />
        <Image
          src="/ace-logo-mark.png"
          alt="학생회 ACE 로고"
          width={480}
          height={372}
          priority
          className="h-auto w-24 drop-shadow-[0_0_30px_rgb(226_201_138/0.45)] md:w-32"
        />
        <p className="mt-8 mr-[-0.6em] font-serif text-sm tracking-[0.6em] text-gilt-soft md:text-base">
          {CEREMONY_YEAR}
        </p>
        <h1 className="mt-3 font-serif font-extrabold leading-none text-gilt">
          <span className="mr-[-0.18em] block text-6xl tracking-[0.18em] sm:text-7xl md:text-8xl">
            ACE
          </span>
          <span className="mr-[-0.3em] mt-2 block text-2xl tracking-[0.3em] sm:text-3xl md:text-4xl">
            AWARDS
          </span>
        </h1>
        <p className="mt-8 font-serif text-lg tracking-[0.4em] mr-[-0.4em] text-paper md:text-xl">
          시상식
        </p>
        <Suspense fallback={<p className="mt-4 h-6" />}>
          <AwardCount />
        </Suspense>
        <Link
          href="/awards"
          className="mt-12 inline-flex min-h-11 items-center rounded-full border border-gilt/60 px-7 font-serif text-base font-extrabold tracking-[0.2em] text-gilt-soft transition hover:border-gilt hover:bg-gilt/10"
        >
          상장 보기
        </Link>
      </section>

      <footer className="flex justify-center pb-6">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center px-4 text-xs text-frost/40 underline-offset-4 hover:underline"
        >
          관리자
        </Link>
      </footer>
    </main>
  );
}

async function AwardCount() {
  const groups = await listCeremonyGroups();
  const members = groups.flatMap((g) => g.members);
  const awards = members.reduce((n, m) => n + m.awards.length, 0);
  if (members.length === 0)
    return <p className="mt-4 text-sm text-frost/60">수상자 발표 전입니다</p>;
  return (
    <p className="mt-4 text-sm text-frost/70">
      수상자 {members.length}명 · 상 {awards}개
    </p>
  );
}
