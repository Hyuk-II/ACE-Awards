"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { RosterSky } from "@/components/RosterSky";
import type { CeremonyGroup } from "@/lib/ceremonyQueries";
import type { RosterGroup } from "@/lib/participantQueries";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import { TREE_STAR_GROUP_NAME } from "@/lib/treeStarGroup";
import { AwardeeShowcase } from "./AwardeeShowcase";

// 시상식 별 화면 (/awards): 예전 메인의 3차원 별 공간 그대로. 국 별을 누르면 별자리가 퍼지고,
// 이름을 누르면 별 위에 그 사람의 상장이 겹쳐 뜬다. 닫으면 별자리로 돌아간다.
// intro가 있으면 시상식 첫 화면(/): 별이 ACE 로고로 모여 있고, 공개 시각이 지나면 나오는
// "시상식 보기"를 누르면 로고가 흩어져 같은 별 화면이 된다 (DECISIONS.md 2026-12-18).

const NO_VIEWER = -1;

const introButtonClass =
  "inline-flex min-h-11 items-center rounded-full border border-gilt/60 bg-black/40 px-6 font-serif text-base font-extrabold tracking-[0.2em] text-gilt-soft transition hover:border-gilt hover:bg-gilt/10";

type Intro = {
  /** 서버가 그릴 때 이미 공개 시각이 지났는지. 아니면 상 내용 없이 왔으므로 누를 때 다시 받는다 */
  revealed: boolean;
  /** 공개 시각 (ms). 화면을 띄워 둔 채 이 시각이 되면 버튼이 나온다 */
  revealAt: number;
};

export function CeremonySky({ groups, intro }: { groups: CeremonyGroup[]; intro?: Intro }) {
  const router = useRouter();
  const [inLogo, setInLogo] = useState(intro !== undefined);
  const [canEnter, setCanEnter] = useState(intro?.revealed ?? false);
  useEffect(() => {
    if (!intro || canEnter) return;
    const id = setTimeout(() => setCanEnter(true), Math.max(0, intro.revealAt - Date.now()));
    return () => clearTimeout(id);
  }, [intro, canEnter]);
  const enter = () => {
    setInLogo(false);
    if (!intro?.revealed) router.refresh();
  };

  // 별 공간은 작성용 명단 모양(RosterGroup)을 받는다. 시상식에는 필수·작성 표시가 없다
  const sky = useMemo(() => {
    const asRoster = (g: CeremonyGroup): RosterGroup => ({
      id: g.id,
      name: g.name,
      members: g.members.map((m) => ({
        id: m.id,
        name: m.name,
        required: false,
        written: false,
        isLeader: m.isLeader,
      })),
    });
    const belt = groups.find((g) => g.name === TREE_STAR_GROUP_NAME);
    return {
      groups: groups.filter((g) => g !== belt).map(asRoster),
      belt: belt ? asRoster(belt) : null,
    };
  }, [groups]);
  const order = useMemo(() => groups.flatMap((g) => g.members), [groups]);

  const [pickedId, setPickedId] = useState<number | null>(null);
  const index = order.findIndex((m) => m.id === pickedId);
  const picked = index >= 0 ? order[index] : null;
  const close = useCallback(() => setPickedId(null), []);

  return (
    <>
      <RosterSky
        groups={sky.groups}
        beltGroup={sky.belt}
        viewerId={NO_VIEWER}
        writingOpen={false}
        onPick={setPickedId}
        logoHold={inLogo}
      />
      {intro && inLogo && (
        <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col items-center pb-2">
          {canEnter && (
            <div className="flex gap-3">
              <button type="button" onClick={enter} className={introButtonClass}>
                시상식 보기
              </button>
              <Link href="/party" className={introButtonClass}>
                뒷풀이
              </Link>
            </div>
          )}
          <Link
            href="/login"
            className="mt-4 inline-flex min-h-11 items-center px-4 text-xs text-frost/40 underline-offset-4 hover:underline"
          >
            관리자
          </Link>
        </div>
      )}
      {intro && !inLogo && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-10 flex h-14 items-center justify-center">
          <h1 className="mr-[-0.25em] font-serif text-lg font-extrabold tracking-[0.25em] text-gilt">
            상장 보기
          </h1>
        </header>
      )}
      {picked && (
        <AwardeeOverlay
          key={picked.id}
          onClose={close}
          prev={order[index - 1] ?? null}
          next={order[index + 1] ?? null}
          onMove={setPickedId}
        >
          <AwardeeShowcase member={picked} />
        </AwardeeOverlay>
      )}
    </>
  );
}

type Neighbor = { id: number; name: string } | null;

function AwardeeOverlay({
  children,
  onClose,
  prev,
  next,
  onMove,
}: {
  children: React.ReactNode;
  onClose: () => void;
  prev: Neighbor;
  next: Neighbor;
  onMove: (id: number) => void;
}) {
  // Esc는 상장 창만 닫는다 (별자리는 열린 채로). 별자리의 Esc 처리보다 먼저 받는다
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-40 overflow-y-auto bg-black/75 backdrop-blur-[2px]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="mx-auto max-w-xl px-5 pb-12 pt-4 md:px-8">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="inline-flex size-11 items-center justify-center rounded-full text-2xl text-frost/80 hover:text-white"
          >
            ✕
          </button>
        </div>
        {children}
        <nav className="mt-12 grid grid-cols-2 gap-3" aria-label="수상자 넘기기">
          {prev ? <NeighborButton who={prev} dir="prev" onMove={onMove} /> : <span />}
          {next ? <NeighborButton who={next} dir="next" onMove={onMove} /> : <span />}
        </nav>
      </div>
    </div>
  );
}

function NeighborButton({
  who,
  dir,
  onMove,
}: {
  who: { id: number; name: string };
  dir: "prev" | "next";
  onMove: (id: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onMove(who.id)}
      className={`flex min-h-14 flex-col justify-center rounded-md border border-gilt/30 bg-black/40 px-4 py-2 hover:border-gilt/70 ${
        dir === "next" ? "items-end text-right" : "items-start text-left"
      }`}
    >
      <span className="text-xs text-frost/60">
        {dir === "prev" ? "← 이전 수상자" : "다음 수상자 →"}
      </span>
      <span className="font-serif font-extrabold text-paper">
        {nameWithoutGroupSuffix(who.name)}
      </span>
    </button>
  );
}
