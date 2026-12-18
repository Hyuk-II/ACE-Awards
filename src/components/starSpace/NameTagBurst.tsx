"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { RosterGroup } from "@/lib/participantQueries";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";

// 국 별을 누르면 별자리가 퍼진 뒤 별마다 그 아래에 이름 글씨가 뜬다 (메인 화면의 국 주석과 같은 글씨, 카드 없음).
// 국방부는 수송기에서 이름이 하나씩 떨어져 별 자리에 내려앉는다 (airdrop).
// 이름을 누르면 바로 작성 화면으로 간다. 누르는 자리는 별과 이름을 함께 덮는다.
// 꼭 써야 할 사람은 금색 글씨, 이미 쓴 사람은 흐린 글씨와 ✓. 국장은 큰 별(셰이더)과 조금 더 밝은 글씨.
// 국을 골라서 보므로 이름 뒤 "(기획)" 같은 국 표시는 뗀다.

type Props = {
  group: RosterGroup;
  /** 이름마다 누르는 자리 폭과 별 자리 (별자리가 다 퍼졌을 때, px) */
  widths: number[];
  spots: { x: number; y: number }[];
  /** 확대가 끝날 때까지 기다렸다 나온다 (ms) */
  delayMs: number;
  /** 좁은 화면: 글자를 줄인다 (estimateTagWidth의 compact와 맞춘다) */
  compact: boolean;
  viewerId: number;
  writingOpen: boolean;
  onClose: () => void;
  /** 있으면 이름을 누를 때 작성 화면 대신 이것을 부른다 (시상식: 상장 보기) */
  onPick?: (memberId: number) => void;
  /** 비행기가 떨어뜨리는 자리·시각 (있으면 airdrop, 없으면 상자에서 튀어나옴) */
  drops?: { x: number; y: number; delayMs: number }[];
};

const STAGGER_MS = 45;
/** 누르는 자리: 별 위 16px부터 이름 아래(별 아래 32px)까지. 가운데가 별보다 NAME_SHIFT 아래 */
const HIT_H = 48;
const NAME_SHIFT = 8;
/** 국장 별은 커서 이름을 조금 더 내린다 */
const LEADER_SHIFT = 16;

export function NameTagBurst({
  group,
  widths,
  spots,
  delayMs,
  compact,
  viewerId,
  writingOpen,
  onClose,
  onPick,
  drops,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current
      ?.querySelector<HTMLElement>("a, button, [tabindex]")
      ?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={`${group.name} 명단`}
      className="pointer-events-none absolute inset-0 z-[3]"
    >
      {group.members.map((m, i) => {
        const spot = spots[i];
        const me = m.id === viewerId;
        const todo = m.required && !m.written;
        const name = nameWithoutGroupSuffix(m.name);
        const style = {
          left: spot.x,
          top: spot.y + (m.isLeader ? LEADER_SHIFT : NAME_SHIFT),
          width: widths[i],
          height: HIT_H,
          ...(drops?.[i]
            ? {
                "--dx": `${drops[i].x - spot.x}px`,
                "--dy": `${drops[i].y - spot.y}px`,
                "--sway": `${i % 2 ? -18 : 18}px`,
                "--delay": `${drops[i].delayMs}ms`,
              }
            : {
                "--dx": "0px",
                "--dy": "0px",
                "--delay": `${delayMs + i * STAGGER_MS}ms`,
              }),
        } as React.CSSProperties;
        const cls = `${drops?.[i] ? "name-drop" : "name-pop"} ${m.isLeader ? "font-semibold" : ""} pointer-events-auto absolute flex flex-col items-center justify-end whitespace-nowrap pb-0.5 font-serif [text-shadow:0_0_6px_#000,0_0_2px_#000] focus-visible:outline-2 focus-visible:outline-white/60 ${compact ? "text-[12px] tracking-[0.12em]" : "text-[13px] tracking-[0.18em]"} ${
          me
            ? m.isLeader
              ? "text-white/85"
              : "text-white/60"
            : todo
              ? "font-semibold text-gilt"
              : m.written
                ? "text-white/55"
                : m.isLeader
                  ? "text-white"
                  : "text-white/80"
        }`;
        const label = (
          <span>
            {name}
            {m.written && !me && (
              <span aria-label="작성 완료" className="ml-0.5 text-[11px] tracking-normal">
                ✓
              </span>
            )}
          </span>
        );
        if (onPick)
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onPick(m.id)}
              className={`${cls} hover:text-white`}
              style={style}
              aria-label={`${m.isLeader ? "국장 " : ""}${name} 상장 보기`}
            >
              {label}
            </button>
          );
        if (me || !writingOpen)
          return (
            <span key={m.id} className={cls} style={style}>
              {me ? <span aria-label={m.isLeader ? "국장, 나" : undefined}>나</span> : label}
            </span>
          );
        return (
          <Link
            key={m.id}
            href={`/write?to=${m.id}`}
            // 닫고 이동: Next가 화면 상태를 보존해서, 돌아왔을 때 열린 채로 남지 않게
            onClick={onClose}
            className={`${cls} hover:text-white`}
            style={style}
            aria-label={`${m.isLeader ? "국장 " : ""}${name}${todo ? ", 필수 작성 대상" : ""}${m.written ? ", 작성 완료, 수정" : ", 작성"}`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
