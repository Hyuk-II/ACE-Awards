import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AwardCertificate } from "@/components/ceremony/AwardCertificate";
import { getCeremonyMember } from "@/lib/ceremonyQueries";
import { ceremonyGroupLabel } from "@/lib/ceremonyGroupLabel";
import { certificateNumber } from "@/lib/certificateText";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";

// 한 사람의 상장. 로그인 없이 보인다. 아래 "이전·다음 수상자"로 시상식 순서대로 넘긴다.

export default function AwardeePage({ params }: PageProps<"/awards/[id]">) {
  return (
    <main className="relative min-h-dvh px-5 pb-12 pt-6 md:px-8">
      <div aria-hidden className="ceremony-stage absolute inset-x-0 top-0 -z-10 h-[80svh]" />
      <div className="mx-auto max-w-xl">
        <Link
          href="/#awardees"
          className="inline-flex min-h-11 items-center text-sm text-frost/70 hover:text-gilt-soft"
        >
          ← 시상식
        </Link>
        <Suspense fallback={<p className="py-20 text-center text-frost/60">불러오는 중</p>}>
          {params.then(({ id }) => (
            <Awardee id={Number(id)} />
          ))}
        </Suspense>
      </div>
    </main>
  );
}

async function Awardee({ id }: { id: number }) {
  const data = Number.isInteger(id) ? await getCeremonyMember(id) : null;
  if (!data) notFound();
  const { member, prev, next, position, total } = data;
  const name = nameWithoutGroupSuffix(member.name);
  const groupLabel = ceremonyGroupLabel(member.groupName);
  const mains = member.awards.filter((a) => a.isMain);
  const others = member.awards.filter((a) => !a.isMain);

  return (
    <>
      <header className="mt-6 text-center">
        <p className="text-sm tracking-[0.3em] mr-[-0.3em] text-gilt-soft">
          {groupLabel}
          {member.isLeader && " · 국장"}
        </p>
        <h1 className="mt-2 font-serif text-5xl font-extrabold text-gilt md:text-6xl">{name}</h1>
      </header>

      <div className="mt-10 space-y-10">
        {mains.map((a, i) => (
          <AwardCertificate
            key={a.id}
            number={certificateNumber(position, i, mains.length)}
            title={a.title}
            reason={a.reason}
            groupLabel={groupLabel}
            name={name}
            delay={150 + i * 250}
          />
        ))}
      </div>

      {others.length > 0 && (
        <section className="mt-10 text-center">
          <h2 className="text-sm tracking-[0.3em] mr-[-0.3em] text-gilt-soft">함께 받은 상</h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {others.map((a) => (
              <li
                key={a.id}
                className="rounded-full border border-gilt/35 px-3.5 py-1.5 font-serif text-sm font-extrabold text-paper"
              >
                {a.title}
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="mt-12 grid grid-cols-2 gap-3" aria-label="수상자 넘기기">
        {prev ? (
          <Link
            href={`/awards/${prev.id}`}
            className="flex min-h-14 flex-col justify-center rounded-md border border-gilt/30 px-4 py-2 hover:border-gilt/70"
          >
            <span className="text-xs text-frost/60">← 이전 수상자</span>
            <span className="font-serif font-extrabold text-paper">
              {nameWithoutGroupSuffix(prev.name)}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/awards/${next.id}`}
            className="flex min-h-14 flex-col items-end justify-center rounded-md border border-gilt/30 px-4 py-2 text-right hover:border-gilt/70"
          >
            <span className="text-xs text-frost/60">다음 수상자 →</span>
            <span className="font-serif font-extrabold text-paper">
              {nameWithoutGroupSuffix(next.name)}
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
      <p className="mt-4 text-center text-xs text-frost/40">
        {position} / {total}
      </p>
    </>
  );
}
