import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { listCeremonyGroups, type CeremonyMember } from "@/lib/ceremonyQueries";
import { ceremonyGroupLabel } from "@/lib/ceremonyGroupLabel";
import { CEREMONY_YEAR } from "@/lib/certificateText";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";

// 시상식 첫 화면. 로그인 없이 보인다 (DECISIONS.md 2026-12-18).
// 국별 수상자와 받은 상 이름을 보여주고, 누르면 그 사람의 상장(/awards/[id])으로 간다.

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
        <a
          href="#awardees"
          className="mt-12 inline-flex min-h-11 items-center rounded-full border border-gilt/60 px-6 text-sm text-gilt-soft transition hover:border-gilt hover:bg-gilt/10"
        >
          수상자 보기
        </a>
      </section>

      <Suspense fallback={<p className="py-20 text-center text-frost/60">불러오는 중</p>}>
        <Awardees />
      </Suspense>

      <footer className="flex justify-center pb-10 pt-6">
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

async function Awardees() {
  const groups = await listCeremonyGroups();
  return (
    <div id="awardees" className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-10 md:px-8">
      {groups.map((g) => (
        <section key={g.name} className="mt-14 first:mt-4">
          <div className="flex items-center gap-4">
            <span
              className="h-px flex-1 bg-gradient-to-r from-transparent to-gilt/50"
              aria-hidden
            />
            <h2 className="font-serif text-2xl font-extrabold tracking-[0.2em] mr-[-0.2em] text-gilt md:text-3xl">
              {ceremonyGroupLabel(g.name)}
            </h2>
            <span
              className="h-px flex-1 bg-gradient-to-l from-transparent to-gilt/50"
              aria-hidden
            />
          </div>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {g.members.map((m) => (
              <li key={m.id}>
                <AwardeeCard member={m} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function AwardeeCard({ member }: { member: CeremonyMember }) {
  return (
    <Link
      href={`/awards/${member.id}`}
      className="group flex h-full flex-col rounded-md border border-gilt/25 bg-gradient-to-b from-dusk/90 to-night/90 px-4 pb-4 pt-3.5 transition hover:-translate-y-0.5 hover:border-gilt/70 hover:shadow-[0_10px_30px_-12px_rgb(200_160_75/0.5)]"
    >
      <span className="flex items-center gap-2">
        <span className="font-serif text-lg font-extrabold text-paper md:text-xl">
          {nameWithoutGroupSuffix(member.name)}
        </span>
        {member.isLeader && (
          <span className="rounded-sm border border-gilt/60 px-1.5 text-[11px] leading-5 text-gilt-soft">
            국장
          </span>
        )}
      </span>
      <ul className="mt-2 space-y-1">
        {member.awards
          .filter((a) => a.isMain)
          .map((a) => (
            <li
              key={a.id}
              className="font-serif text-sm font-extrabold leading-snug text-gilt md:text-base"
            >
              {a.title}
            </li>
          ))}
      </ul>
      {/* 메인이 아닌 상은 이름만 작게 */}
      {member.awards.some((a) => !a.isMain) && (
        <p className="mt-2 text-xs leading-relaxed text-frost/55">
          {member.awards
            .filter((a) => !a.isMain)
            .map((a) => a.title)
            .join(" · ")}
        </p>
      )}
      <span className="mt-auto pt-3 text-xs text-frost/50 transition group-hover:text-gilt-soft">
        상장 보기 →
      </span>
    </Link>
  );
}
