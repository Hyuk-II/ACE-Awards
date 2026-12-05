import { Suspense } from "react";
import { setWritingOpen } from "@/app/actions/adminActions";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/admin/AdminNav";
import { AssignmentRunForm } from "@/components/admin/AssignmentRunForm";
import {
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from "@/components/admin/adminFormStyles";
import {
  countEntries,
  getWritingSettings,
  listMemberProgress,
  requireAdmin,
  type MemberProgress,
} from "@/lib/adminQueries";

/** 받은 문구가 이 수 이하면 강조한다 (개요 문서 6번: 0~1개) */
const LOW_RECEIVED = 1;

export default function AdminProgressPage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-6xl">
      <SiteHeader />
      <AdminNav current="/admin" />
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <AdminProgress />
      </Suspense>
    </main>
  );
}

function percent(done: number, total: number) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

async function AdminProgress() {
  await requireAdmin();
  const [settings, members, entryCount] = await Promise.all([
    getWritingSettings(),
    listMemberProgress(),
    countEntries(),
  ]);

  const requiredTotal = members.reduce((s, m) => s + m.requiredCount, 0);
  const requiredDone = members.reduce((s, m) => s + m.requiredDone, 0);
  const lowReceived = members.filter((m) => m.receivedCount <= LOW_RECEIVED).length;
  const neverLoggedIn = members.filter((m) => !m.everLoggedIn).length;
  const passwordUnchanged = members.filter((m) => !m.passwordChanged).length;
  const groups = [...Map.groupBy(members, (m) => m.groupName)];

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
      <div>
        <section className="mt-8">
          <h1 className="font-serif text-2xl font-extrabold text-paper md:text-3xl">진행 현황</h1>
          <p className="mt-4 font-serif text-5xl font-extrabold text-gilt">
            {percent(requiredDone, requiredTotal)}
            <span className="ml-1 text-2xl">%</span>
          </p>
          <p className="mt-1 text-sm text-frost/80">
            필수 작성 {requiredTotal}건 중 {requiredDone}건 완료 · 전체 문구 {entryCount}개
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
            <SummaryStat label="받은 문구 0~1개" value={lowReceived} alert={lowReceived > 0} />
            <SummaryStat label="한 번도 접속 안 함" value={neverLoggedIn} />
            <SummaryStat label="비밀번호 그대로" value={passwordUnchanged} />
          </dl>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-paper">그룹별 완료율</h2>
          <ul className="mt-3 space-y-3">
            {groups.map(([groupName, list]) => {
              const total = list.reduce((s, m) => s + m.requiredCount, 0);
              const done = list.reduce((s, m) => s + m.requiredDone, 0);
              const p = percent(done, total);
              return (
                <li key={groupName}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="text-paper">{groupName}</span>
                    <span className="shrink-0 text-frost/80">
                      {done}/{total} · {p}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-dusk">
                    <div className="h-full bg-gilt" style={{ width: `${p}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-10 rounded-lg bg-dusk px-5 py-5">
          <h2 className="text-lg font-semibold text-paper">작성 기간</h2>
          <p className="mt-1 text-sm text-frost/80">
            {settings.writingOpen
              ? "지금 열려 있습니다. 닫으면 참여자가 쓰거나 고칠 수 없습니다."
              : "지금 닫혀 있습니다. 참여자는 쓴 문구를 보기만 할 수 있습니다."}
          </p>
          <form action={setWritingOpen} className="mt-4">
            <input type="hidden" name="open" value={settings.writingOpen ? "false" : "true"} />
            <button
              type="submit"
              className={settings.writingOpen ? adminSecondaryButtonClass : adminPrimaryButtonClass}
            >
              {settings.writingOpen ? "작성 마감하기" : "작성 열기"}
            </button>
          </form>
        </section>

        <section className="mt-6 rounded-lg bg-dusk px-5 py-5">
          <h2 className="text-lg font-semibold text-paper">랜덤 배정</h2>
          <p className="mb-4 mt-1 text-sm text-frost/80">
            {settings.currentRound === 0
              ? "아직 배정하지 않았습니다. 명단과 그룹별 인원 수(k)를 확인한 뒤 실행하세요."
              : `지금은 ${settings.currentRound}회차 배정입니다.`}
          </p>
          <AssignmentRunForm currentRound={settings.currentRound} entryCount={entryCount} />
        </section>

        <section className="mt-6 rounded-lg bg-dusk px-5 py-5">
          <h2 className="text-lg font-semibold text-paper">내보내기</h2>
          <p className="mb-4 mt-1 text-sm text-frost/80">
            받는 사람, 상 이름, 이유, 작성자가 담깁니다. 작성자는 이 파일에서만 볼 수 있습니다.
          </p>
          <a href="/admin/export" download className={`inline-block ${adminSecondaryButtonClass}`}>
            CSV 받기
          </a>
        </section>
      </div>

      <section className="mt-12 lg:mt-8">
        <h2 className="text-lg font-semibold text-paper">사람별 현황</h2>
        <p className="mt-1 text-sm text-frost/60">
          쓴 개수와 받은 개수입니다. 누가 누구에게 썼는지는 CSV에서 확인합니다.
        </p>
        {groups.map(([groupName, list]) => (
          <div key={groupName} className="mt-6">
            <div className="flex items-baseline justify-between gap-3 border-b border-dusk-line pb-1.5 text-xs text-frost/60">
              <h3 className="text-sm font-semibold text-gilt-soft">{groupName}</h3>
              <span className="flex shrink-0 gap-3">
                <span className="w-14 text-right">필수</span>
                <span className="w-14 text-right">받음</span>
              </span>
            </div>
            <ul className="divide-y divide-dusk-line/60">
              {list.map((m) => (
                <MemberProgressRow key={m.id} member={m} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

function SummaryStat({ label, value, alert }: { label: string; value: number; alert?: boolean }) {
  return (
    <div className="rounded-md bg-dusk px-2 py-3">
      <dd
        className={`font-serif text-2xl font-extrabold ${alert ? "text-[#f0a49d]" : "text-paper"}`}
      >
        {value}
      </dd>
      <dt className="mt-0.5 text-xs leading-snug text-frost/70">{label}</dt>
    </div>
  );
}

function MemberProgressRow({ member: m }: { member: MemberProgress }) {
  const requiredComplete = m.requiredCount > 0 && m.requiredDone >= m.requiredCount;
  const low = m.receivedCount <= LOW_RECEIVED;
  const notes = [!m.everLoggedIn && "미접속", !m.passwordChanged && "비밀번호 그대로"].filter(
    Boolean,
  );
  return (
    <li className="flex items-center gap-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-paper">
          {m.name}
          {m.isAdmin && <span className="ml-1.5 text-xs text-gilt">관리자</span>}
        </p>
        {notes.length > 0 && <p className="text-xs text-frost/60">{notes.join(" · ")}</p>}
      </div>
      <span
        className={`w-14 shrink-0 text-right text-sm tabular-nums ${requiredComplete ? "text-frost/60" : "font-semibold text-paper"}`}
      >
        {m.requiredDone}/{m.requiredCount}
      </span>
      <span
        className={`w-14 shrink-0 text-right text-sm tabular-nums ${low ? "font-semibold text-[#f0a49d]" : "text-frost/80"}`}
      >
        {m.receivedCount}개
      </span>
    </li>
  );
}
