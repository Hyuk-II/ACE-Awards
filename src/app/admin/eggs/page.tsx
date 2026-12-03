import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/admin/AdminNav";
import { listEasterEggLog, requireAdmin, type EasterEggLogRow } from "@/lib/adminQueries";
import { EASTER_EGGS, type EasterEggKind } from "@/lib/treeEasterEggs";

// 관리자: 사람별 이스터에그 발견 기록 (DECISIONS.md 2026-12-03)

const EGG_KINDS = Object.keys(EASTER_EGGS) as EasterEggKind[];

export default function AdminEasterEggPage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-4xl">
      <SiteHeader />
      <AdminNav current="/admin/eggs" />
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <EasterEggLog />
      </Suspense>
    </main>
  );
}

const timeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

type PersonLog = {
  memberId: number;
  name: string;
  groupName: string | null;
  counts: Partial<Record<string, number>>;
  lastAt: Date;
};

function byPerson(rows: EasterEggLogRow[]): PersonLog[] {
  const people = new Map<number, PersonLog>();
  for (const r of rows) {
    const p = people.get(r.memberId) ?? {
      memberId: r.memberId,
      name: r.name,
      groupName: r.groupName,
      counts: {},
      lastAt: r.lastAt,
    };
    p.counts[r.egg] = r.count;
    if (r.lastAt > p.lastAt) p.lastAt = r.lastAt;
    people.set(r.memberId, p);
  }
  return [...people.values()].sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());
}

async function EasterEggLog() {
  await requireAdmin();
  const rows = await listEasterEggLog();
  const people = byPerson(rows);

  return (
    <>
      <section className="mt-8">
        <h1 className="font-serif text-2xl font-extrabold text-snow md:text-3xl">이스터에그</h1>
        <p className="mt-1 text-sm text-frost/80">메인 트리에서 누가 무엇을 발견했는지</p>
        <dl className="mt-5 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          {EGG_KINDS.map((egg) => (
            <div key={egg} className="rounded-md bg-fir px-2 py-3">
              <dd className="font-serif text-2xl font-extrabold text-snow">
                {rows.filter((r) => r.egg === egg).length}
                <span className="ml-0.5 text-sm font-normal text-frost/70">명</span>
              </dd>
              <dt className="mt-0.5 text-xs leading-snug text-frost/70">{EASTER_EGGS[egg]}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-snow">사람별 기록</h2>
        {people.length === 0 ? (
          <p className="mt-3 text-sm text-frost/60">아직 아무도 발견하지 않았습니다.</p>
        ) : (
          <ul className="mt-3 divide-y divide-fir-line/60 border-t border-fir-line">
            {people.map((p) => (
              <li key={p.memberId} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate text-snow">
                    {p.name}
                    <span className="ml-1.5 text-xs text-frost/60">{p.groupName ?? "운영진"}</span>
                  </p>
                  <span className="shrink-0 text-xs text-frost/60">
                    {timeFormat.format(p.lastAt)}
                  </span>
                </div>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">
                  {EGG_KINDS.filter((egg) => p.counts[egg]).map((egg) => (
                    <li
                      key={egg}
                      className="rounded-full border border-gilt/50 px-2.5 py-0.5 text-xs text-gilt-soft"
                    >
                      {EASTER_EGGS[egg]}
                      <span className="ml-1 tabular-nums text-frost/70">{p.counts[egg]}회</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
