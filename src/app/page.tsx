import { Suspense } from "react";
import { CeremonySky } from "@/components/ceremony/CeremonySky";
import { listCeremonyGroups } from "@/lib/ceremonyQueries";
import { isCeremonyRevealed, REVEAL_AT } from "@/lib/ceremonyRevealTime";

// 시상식 첫 화면. 로그인 없이 보인다 (DECISIONS.md 2026-12-18).
// 별이 ACE 로고로 모여 있고, 공개 시각이 지나면 "시상식 보기"가 나온다. 누르면 로고가 흩어져
// 국 별 → 이름을 골라 상장을 보는 별 화면이 된다. 위 h-14는 별 화면 머리글 자리(data-sky-top)다.

export default function CeremonyHomePage() {
  return (
    <main className="mx-auto max-w-5xl px-5 md:px-8">
      <div data-sky-top aria-hidden className="h-14" />
      <Suspense fallback={null}>
        <Sky />
      </Suspense>
    </main>
  );
}

async function Sky() {
  const groups = await listCeremonyGroups();
  // DB를 읽은 뒤에 시각을 본다 (cacheComponents: 미리 그리는 단계에서 현재 시각을 읽지 않게)
  const revealed = isCeremonyRevealed();
  // 공개 전에는 상 내용을 브라우저에 보내지 않는다 (별과 이름만)
  const shown = revealed
    ? groups
    : groups.map((g) => ({ ...g, members: g.members.map((m) => ({ ...m, awards: [] })) }));
  return <CeremonySky groups={shown} intro={{ revealed, revealAt: REVEAL_AT.getTime() }} />;
}
