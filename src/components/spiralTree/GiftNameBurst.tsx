"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { RosterGroup } from "@/lib/participantQueries";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";

// 선물상자(또는 별)를 누르면 그 자리에서 국 사람 이름표가 차례로 튀어나온다.
// 이름표는 선물상자 아래로 깔린다. 이름을 누르면 바로 작성 화면으로 간다.
// 꼭 써야 할 사람은 금색, 이미 쓴 사람은 ✓. 국을 골라서 보므로 이름 뒤 "(기획)" 같은 국 표시는 뗀다.

type Props = {
  group: RosterGroup;
  /** 튀어나오는 자리 (상자 뚜껑 위, 별 아래) */
  origin: { x: number; y: number };
  /** 이름표마다 폭과 놓일 자리 (layoutNameBurst) */
  widths: number[];
  spots: { x: number; y: number }[];
  viewerId: number;
  writingOpen: boolean;
  onClose: () => void;
};

const STAGGER_MS = 45;

export function GiftNameBurst({
  group,
  origin,
  widths,
  spots,
  viewerId,
  writingOpen,
  onClose,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>("a, [tabindex]")?.focus({ preventScroll: true });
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
          top: spot.y,
          width: widths[i],
          "--dx": `${origin.x - spot.x}px`,
          "--dy": `${origin.y - spot.y}px`,
          "--delay": `${i * STAGGER_MS}ms`,
        } as React.CSSProperties;
        const cls = `name-pop pointer-events-auto absolute flex h-10 items-center justify-center gap-1 whitespace-nowrap rounded-full font-serif text-sm font-extrabold shadow-[0_6px_16px_-6px_rgb(0_0_0/0.9)] ${
          me
            ? "bg-pine/90 text-frost/70 ring-1 ring-fir-line"
            : todo
              ? "bg-gilt text-pine ring-2 ring-gilt-soft"
              : m.written
                ? "bg-pine/90 text-frost/80 ring-1 ring-fir-line"
                : "bg-snow text-pine ring-1 ring-gilt/60"
        }`;
        const label = (
          <>
            {name}
            {m.written && !me && (
              <span aria-label="작성함" className="text-xs">
                ✓
              </span>
            )}
          </>
        );
        if (me || !writingOpen)
          return (
            <span key={m.id} className={cls} style={style}>
              {me ? "나" : label}
            </span>
          );
        return (
          <Link
            key={m.id}
            href={`/write?to=${m.id}`}
            // 닫고 이동: Next가 화면 상태를 보존해서, 돌아왔을 때 열린 채로 남지 않게
            onClick={onClose}
            className={`${cls} hover:brightness-110`}
            style={style}
            aria-label={`${name}${todo ? ", 꼭 써야 할 사람" : ""}${m.written ? ", 작성함, 고치기" : ", 쓰기"}`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
