import Link from "next/link";
import { Suspense } from "react";
import { CertificateForm } from "@/components/CertificateForm";
import { SiteHeader } from "@/components/SiteHeader";
import {
  findMember,
  findMyEntryFor,
  isRequiredTarget,
  isWritingOpen,
  listOtherMembers,
  requireMember,
} from "@/lib/participantQueries";

export default function WriteAwardPage({ searchParams }: PageProps<"/write">) {
  return (
    <main className="mx-auto max-w-md px-5 pb-16">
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

  if (!(await isWritingOpen())) {
    return (
      <p className="mt-10 text-frost">
        작성 기간이 끝났습니다.{" "}
        <Link href="/me" className="text-gilt underline underline-offset-4">
          내가 쓴 상장 보기
        </Link>
      </p>
    );
  }

  const targetId = Number(params.to);
  const target =
    Number.isInteger(targetId) && targetId !== me.id ? await findMember(targetId) : null;

  if (!target) {
    const candidates = await listOtherMembers(me.id);
    return (
      <>
        <p className="mb-5 mt-2 text-sm text-frost/80">
          받을 사람을 고르고 상 이름과 이유를 쓰세요.
        </p>
        <CertificateForm candidates={candidates} />
      </>
    );
  }

  const [existing, required] = await Promise.all([
    findMyEntryFor(me.id, target.id),
    isRequiredTarget(me.id, target.id),
  ]);
  return (
    <>
      <p className="mb-5 mt-2 text-sm text-frost/80">
        {existing ? "전에 쓴 상장을 고칩니다." : `${target.name} 님에게 줄 상장을 씁니다.`}
      </p>
      <CertificateForm
        fixedTarget={{ id: target.id, name: target.name, required }}
        initial={existing ?? undefined}
      />
    </>
  );
}
