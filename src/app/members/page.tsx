import Link from "next/link";
import { Suspense } from "react";
import { RosterSky } from "@/components/RosterSky";
import { SiteHeader } from "@/components/SiteHeader";
import { StaffPreviewNotice } from "@/components/StaffPreviewNotice";
import {
  canWriteEntries,
  isWritingOpen,
  listRosterForViewer,
  requireMember,
} from "@/lib/participantQueries";
import { TREE_STAR_GROUP_NAME } from "@/lib/treeStarGroup";

// 로그인 후 메인 화면: 검은 3차원 별 공간으로 보는 전체 명단 (DECISIONS.md 2026-12-03).
// 별 공간은 화면 전체에 고정되어 깔리고, 헤더·안내문은 그 위(z-10)에 놓인다. data-sky-top 아래부터 국 별을 놓는다.
export default function MembersTreePage({ searchParams }: PageProps<"/members">) {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-5xl">
      <SiteHeader />
      <h1 className="sr-only">전체 명단</h1>
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <MembersTree searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function MembersTree({ searchParams }: Pick<PageProps<"/members">, "searchParams">) {
  const me = await requireMember();
  const [roster, open, params] = await Promise.all([
    listRosterForViewer(me.id),
    isWritingOpen(),
    searchParams,
  ]);
  const starGroup = roster.find((g) => g.name === TREE_STAR_GROUP_NAME) ?? null;
  const groups = roster.filter((g) => g !== starGroup);
  const isStaff = me.groupName === null;

  return (
    <>
      {!canWriteEntries(me) && (
        <div className="relative z-10">
          <StaffPreviewNotice />
        </div>
      )}
      {!isStaff && (
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm">
          {params.saved && <p className="py-1 text-gilt-soft">저장했습니다.</p>}
          {params.password === "changed" && (
            <p className="py-1 text-gilt-soft">비밀번호를 바꿨습니다.</p>
          )}
          {!me.passwordChanged && (
            <Link href="/password" className="py-2.5 text-frost/80 underline underline-offset-4">
              처음 받은 비밀번호를 바꿔 주세요
            </Link>
          )}
          {me.isAdmin && (
            <Link
              href="/admin"
              className="py-2.5 font-semibold text-gilt underline underline-offset-4"
            >
              관리자 화면
            </Link>
          )}
        </div>
      )}
      {!open && (
        <p className="relative z-10 mx-auto mt-2 max-w-md rounded-md border border-gilt/50 px-4 py-3 text-center text-sm text-gilt-soft">
          작성 기간이 끝났습니다.
        </p>
      )}
      <div data-sky-top aria-hidden />
      <RosterSky groups={groups} beltGroup={starGroup} viewerId={me.id} writingOpen={open} />
    </>
  );
}
