import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getClosingSummary, listGroupSummaries } from "@/lib/closingSummaryQueries";
import { isCeremonyRevealed, REVEAL_MODE } from "@/lib/ceremonyRevealTime";
import { skyGroupLabel } from "@/lib/skyGroupLabel";
import { TREE_STAR_GROUP_NAME } from "@/lib/treeStarGroup";

// 마감 후 집계 화면. 마감 시각(src/lib/closingTime.ts)부터 참여자는 모든 주소에서 이 화면으로 온다 (src/proxy.ts).
// 로그인 없이 보인다. 숫자만 보여주고 문구 내용과 작성자는 보여주지 않는다.

export default function ResultsPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center px-5 py-14 text-center md:max-w-2xl md:px-8">
      <Image
        src="/ace-logo-mark.png"
        alt="학생회 ACE 로고"
        width={480}
        height={372}
        priority
        className="h-auto w-24"
      />
      <h1 className="mt-5 font-serif text-3xl font-extrabold text-gilt md:text-4xl">
        작성이 마감되었습니다
      </h1>
      <Suspense fallback={<p className="mt-10 text-frost/60">불러오는 중</p>}>
        <Summary />
      </Suspense>
    </main>
  );
}

async function Summary() {
  const [s, groups] = await Promise.all([getClosingSummary(), listGroupSummaries()]);
  const percent = (a: number, b: number) => (b === 0 ? 0 : Math.round((a / b) * 100));
  const stats = [
    { label: "모인 문구", value: `${s.entries}개` },
    { label: "작성 참여", value: `${s.writers} / ${s.participants}명` },
    { label: "문구를 받은 사람", value: `${s.receivers} / ${s.participants}명` },
    {
      label: "필수 작성 완료",
      value: `${percent(s.requiredDone, s.requiredTotal)}%`,
      sub: `${s.requiredDone} / ${s.requiredTotal}건`,
    },
  ];
  // DB를 읽은 뒤에 시각을 본다 (cacheComponents: 미리 그리는 단계에서 현재 시각을 읽지 않게)
  const revealed = isCeremonyRevealed();
  return (
    <>
      {revealed ? (
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center rounded-full border border-gilt/60 px-6 text-sm text-gilt-soft"
        >
          시상식 보기
        </Link>
      ) : (
        <p className="mt-4 text-sm text-gilt-soft">
          {REVEAL_MODE === "paused" ? "시상식은 곧 공개됩니다" : "시상식은 12월 18일 18시에 공개됩니다"}
        </p>
      )}
      <dl className="mt-10 grid w-full grid-cols-2 gap-3">
        {stats.map((x) => (
          <div key={x.label} className="rounded-lg bg-dusk px-4 py-5">
            <dt className="text-sm text-frost/70">{x.label}</dt>
            <dd className="mt-1 font-serif text-2xl font-extrabold text-paper md:text-3xl">
              {x.value}
            </dd>
            {x.sub && <dd className="mt-0.5 text-xs text-frost/60">{x.sub}</dd>}
          </div>
        ))}
      </dl>

      <section className="mt-10 w-full">
        <h2 className="text-left text-lg font-semibold text-paper">국별 받은 문구</h2>
        <ul className="mt-3 divide-y divide-dusk-line border-y border-dusk-line">
          {groups.map((g) => (
            <li key={g.name} className="flex items-baseline justify-between py-3">
              <span className="font-serif text-lg font-extrabold text-paper">
                {g.name === TREE_STAR_GROUP_NAME ? skyGroupLabel(g.name, true) : g.name}
                <span className="ml-2 font-sans text-sm font-normal text-frost/60">
                  {g.members}명
                </span>
              </span>
              <span className="text-paper">{g.received}개</span>
            </li>
          ))}
        </ul>
      </section>

      <Link
        href="/login"
        className="mt-12 py-2.5 text-xs text-frost/40 underline-offset-4 hover:underline"
      >
        관리자
      </Link>
    </>
  );
}
