import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AwardeeShowcase } from "@/components/ceremony/AwardeeShowcase";
import { getCeremonyMember } from "@/lib/ceremonyQueries";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";

// 한 사람의 상장을 주소로 바로 여는 화면 (보통은 /awards 별 화면에서 겹친 창으로 본다). 로그인 없이 보인다.

export default function AwardeePage({ params }: PageProps<"/awards/[id]">) {
  return (
    <main className="relative min-h-dvh px-5 pb-12 pt-6 md:px-8">
      <div aria-hidden className="ceremony-stage absolute inset-x-0 top-0 -z-10 h-[80svh]" />
      <div className="mx-auto max-w-xl">
        <Link
          href="/awards"
          className="inline-flex min-h-11 items-center text-sm text-frost/70 hover:text-gilt-soft"
        >
          ← 상장 보기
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
  const { member, prev, next, total } = data;
  const neighbor = (who: { id: number; name: string }, dir: "prev" | "next") => (
    <Link
      href={`/awards/${who.id}`}
      className={`flex min-h-14 flex-col justify-center rounded-md border border-gilt/30 px-4 py-2 hover:border-gilt/70 ${dir === "next" ? "items-end text-right" : ""}`}
    >
      <span className="text-xs text-frost/60">
        {dir === "prev" ? "← 이전 수상자" : "다음 수상자 →"}
      </span>
      <span className="font-serif font-extrabold text-paper">
        {nameWithoutGroupSuffix(who.name)}
      </span>
    </Link>
  );

  return (
    <div className="mt-6">
      <AwardeeShowcase member={member} />
      <nav className="mt-12 grid grid-cols-2 gap-3" aria-label="수상자 넘기기">
        {prev ? neighbor(prev, "prev") : <span />}
        {next ? neighbor(next, "next") : <span />}
      </nav>
      <p className="mt-4 text-center text-xs text-frost/40">
        {member.position} / {total}
      </p>
    </div>
  );
}
