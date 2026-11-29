import Link from "next/link";
import { Suspense } from "react";
import { deleteEntry } from "@/app/actions/entryActions";
import { SealMark } from "@/components/SealMark";
import { SiteHeader } from "@/components/SiteHeader";
import { StaffPreviewNotice } from "@/components/StaffPreviewNotice";
import {
  isWritingOpen,
  listMyEntries,
  listRequiredTargets,
  requireMember,
} from "@/lib/participantQueries";

export default function MyAwardsPage({ searchParams }: PageProps<"/me">) {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-5xl">
      <SiteHeader />
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <MyAwards searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MyAwards({ searchParams }: Pick<PageProps<"/me">, "searchParams">) {
  const me = await requireMember();
  const isStaff = me.groupName === null; // 운영진이 참여자 화면을 미리 보는 중
  const [required, entries, open, params] = await Promise.all([
    listRequiredTargets(me.id),
    listMyEntries(me.id),
    isWritingOpen(),
    searchParams,
  ]);
  const savedTargetId = Number(params.saved);
  const doneCount = required.filter((t) => t.written).length;

  return (
    <>
      <h1 className="mt-4 font-serif text-3xl font-extrabold leading-snug text-snow md:text-4xl">
        {me.name} 님,
        <br />
        누구에게 어떤 상을 줄까요
      </h1>

      {isStaff && <StaffPreviewNotice />}

      {!isStaff && (me.isAdmin || !me.passwordChanged || params.password === "changed") && (
        <div className="mt-5 flex max-w-2xl flex-col gap-3">
          {params.password === "changed" && (
            <p className="text-sm text-gilt-soft">비밀번호를 바꿨습니다.</p>
          )}
          {!me.passwordChanged && (
            <p className="text-sm text-frost/80">
              아직 처음 받은 비밀번호를 쓰고 있습니다.{" "}
              <Link
                href="/password"
                className="inline-block py-2.5 font-semibold text-gilt underline underline-offset-4"
              >
                비밀번호 바꾸기
              </Link>
            </p>
          )}
          {me.isAdmin && (
            <Link
              href="/admin"
              className="self-start rounded-md border border-gilt px-4 py-2.5 text-sm font-semibold text-gilt hover:bg-gilt hover:text-pine"
            >
              관리자 화면
            </Link>
          )}
        </div>
      )}

      {!open && (
        <p className="mt-5 max-w-2xl rounded-md border border-gilt/50 px-4 py-3 text-sm text-gilt-soft">
          작성 기간이 끝났습니다. 쓴 문구는 그대로 전달되고, 더는 고칠 수 없습니다.
        </p>
      )}

      <div className="lg:mt-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <div>
          <section className="mt-10">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold text-snow">꼭 써야 할 사람</h2>
              <p className="shrink-0 text-sm text-frost/80">
                {required.length}명 중 {doneCount}명 작성
              </p>
            </div>
            <p className="mt-1 text-sm text-frost/60">
              {me.groupName ?? "같은 국"} 안에서 무작위로 정해졌습니다. 이 사람들이 문구를 하나도 못
              받는 일이 없게 해 주세요.
            </p>

            {required.length === 0 ? (
              <p className="mt-4 text-sm text-frost/70">
                아직 배정이 없습니다. 회장단이 배정하면 여기에 나옵니다.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-fir-line border-y border-fir-line">
                {required.map((t) => (
                  <li key={t.targetId} className="flex items-center gap-4 py-3.5">
                    <SealMark stamped={t.written} animate={t.targetId === savedTargetId} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-serif text-lg font-extrabold text-snow">
                        {t.name}
                      </p>
                      <p className="text-xs text-frost/60">
                        {t.written ? "작성 완료" : "아직 안 씀"}
                      </p>
                    </div>
                    {open && (
                      <Link
                        href={`/write?to=${t.targetId}`}
                        className={
                          t.written
                            ? "rounded-md px-3 py-2.5 text-sm text-frost/80 underline-offset-4 hover:underline"
                            : "rounded-md bg-gilt px-5 py-2.5 text-sm font-semibold text-pine hover:bg-gilt-soft"
                        }
                      >
                        {t.written ? "고치기" : "쓰기"}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {open && (
            <section className="mt-10 rounded-lg bg-fir px-5 py-5">
              <h2 className="text-lg font-semibold text-snow">더 주고 싶은 사람이 있나요?</h2>
              <p className="mt-1 text-sm text-frost/70">국에 상관없이 누구에게나 쓸 수 있습니다.</p>
              <Link
                href="/write"
                className="mt-4 inline-block rounded-md border border-gilt px-4 py-2.5 text-sm font-semibold text-gilt hover:bg-gilt hover:text-pine"
              >
                사람 골라서 쓰기
              </Link>
            </section>
          )}
        </div>

        <section className="mt-12 lg:mt-10">
          <h2 className="text-lg font-semibold text-snow">내가 쓴 문구 {entries.length}개</h2>
          {entries.length === 0 ? (
            <p className="mt-3 text-sm text-frost/70">
              아직 쓴 문구가 없습니다. 꼭 써야 할 사람부터 써 보세요.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {entries.map((e) => (
                <li key={e.id} className="award-card rounded-lg px-5 pb-3 pt-5 sm:px-6">
                  <p className="text-xs text-ink/60">
                    {e.targetName} 님께
                    {e.kind === "required" && " (꼭 써야 할 사람)"}
                  </p>
                  <p className="mt-1 break-words font-serif text-xl font-extrabold">
                    {e.awardTitle}
                  </p>
                  <p className="mt-2 whitespace-pre-line break-words font-serif text-[15px] leading-7 text-ink/85">
                    {e.reason}
                  </p>
                  {open ? (
                    <div className="mt-2 flex gap-2 text-sm">
                      <Link
                        href={`/write?to=${e.targetId}`}
                        className="-ml-2 px-2 py-2.5 font-semibold text-ink underline underline-offset-4"
                      >
                        고치기
                      </Link>
                      <form action={deleteEntry}>
                        <input type="hidden" name="entryId" value={e.id} />
                        <button
                          type="submit"
                          className="px-2 py-2.5 text-seal underline-offset-4 hover:underline"
                        >
                          지우기
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="pb-2" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
