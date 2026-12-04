import Link from "next/link";
import { Suspense } from "react";
import { AwardEntryForm } from "@/components/AwardEntryForm";
import { SiteHeader } from "@/components/SiteHeader";
import { StaffPreviewNotice } from "@/components/StaffPreviewNotice";
import {
  canWriteEntries,
  findMember,
  findMyEntryFor,
  isRequiredTarget,
  isWritingOpen,
  listOtherMembers,
  requireMember,
} from "@/lib/participantQueries";

export default function WriteAwardPage({ searchParams }: PageProps<"/write">) {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-xl md:px-8">
      <SiteHeader />
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <WriteAward searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function WriteAward({ searchParams }: Pick<PageProps<"/write">, "searchParams">) {
  const me = await requireMember();
  const params = await searchParams;
  const preview = !canWriteEntries(me) && <StaffPreviewNotice />; // 쓸 수 없는 운영진의 미리보기

  if (!(await isWritingOpen())) {
    return (
      <p className="mt-10 text-frost">
        작성 기간이 끝났습니다.{" "}
        <Link href="/me" className="text-gilt underline underline-offset-4">
          내가 쓴 문구 보기
        </Link>
      </p>
    );
  }

  const targetId = Number(params.to);
  const target =
    Number.isInteger(targetId) && targetId !== me.id ? await findMember(targetId) : null;

  // 운영진(국 없음)은 받는 사람이 아니므로 목록에서 고르게 한다
  if (!target || target.groupName === null) {
    const candidates = await listOtherMembers(me.id);
    return (
      <>
        {preview}
        <h1 className="mb-6 mt-4 font-serif text-2xl font-extrabold text-paper md:text-3xl">
          더 주고 싶은 사람에게
        </h1>
        <AwardEntryForm candidates={candidates} />
      </>
    );
  }

  const [existing, required] = await Promise.all([
    findMyEntryFor(me.id, target.id),
    isRequiredTarget(me.id, target.id),
  ]);
  return (
    <>
      {preview}
      <h1 className="mb-6 mt-4 font-serif text-2xl font-extrabold text-paper md:text-3xl">
        {existing ? "쓴 문구 고치기" : `${target.name} 님에게 줄 상`}
      </h1>
      <AwardEntryForm
        fixedTarget={{ id: target.id, name: target.name, groupName: target.groupName, required }}
        initial={existing ?? undefined}
      />
    </>
  );
}
