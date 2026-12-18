"use client";

// 진행 화면 말 이동 연출: 주사위 결과가 오면 그 조 말이 커진 채로 한 칸씩 걸어가고, 멈춘 칸에서 다시 작아진다.
// 페이지를 처음 열었을 때 이미 있던 결과는 걷지 않는다. 동작 줄이기 설정이면 바로 멈춘 칸에 둔다.
import { useEffect, useRef, useState } from "react";
import { walkPath } from "@/lib/partyMove";
import type { PartyState } from "@/lib/partyQueries";

const STEP_MS = 420;
const GROW_MS = 450;
const SHRINK_MS = 350;

export type PieceWalk = { groupId: number; cell: number; big: boolean };

export function usePieceWalk(state: PartyState): PieceWalk | null {
  const { phase, lastEvent, current, turnNo } = state;
  const key = phase === "done" && lastEvent && current ? turnNo : null;
  const seen = useRef(key);
  // 상태는 1.5초마다 새 객체로 오므로, 걷는 도중 타이머가 지워지지 않게 차례 번호(key)에만 반응한다
  const latest = useRef({ lastEvent, current });
  useEffect(() => {
    latest.current = { lastEvent, current };
  });
  const [walk, setWalk] = useState<PieceWalk | null>(null);

  useEffect(() => {
    const { lastEvent, current } = latest.current;
    if (key === null || key === seen.current || !lastEvent || !current) return;
    seen.current = key;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const groupId = current.groupId;
    const path = walkPath(lastEvent);
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, w: PieceWalk | null) => timers.push(setTimeout(() => setWalk(w), ms));
    at(0, { groupId, cell: lastEvent.from, big: true });
    path.forEach((cell, k) => at(GROW_MS + k * STEP_MS, { groupId, cell, big: true }));
    const end = GROW_MS + (path.length - 1) * STEP_MS + STEP_MS;
    at(end, { groupId, cell: lastEvent.to, big: false });
    at(end + SHRINK_MS, null);
    return () => timers.forEach(clearTimeout);
  }, [key]);

  return walk;
}
