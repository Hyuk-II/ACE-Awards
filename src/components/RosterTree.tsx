"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { RosterGroup } from "@/lib/participantQueries";

// 전체 명단 화면: 크리스마스 트리의 장식 하나가 국 하나, 맨 위 별이 군바리.
// 장식을 누르면 오른쪽(폰에서는 아래)에 그 국 명단과 쓰기 버튼이 나온다.

// 트리 그림 좌표계(viewBox 400×560) 안의 장식 자리. 앞에서부터 채운다.
const ORNAMENT_SLOTS: [number, number][] = [
  [200, 160],
  [146, 290],
  [256, 284],
  [108, 412],
  [294, 406],
  [200, 426],
  [148, 196],
  [252, 196],
  [200, 300],
];
const STAR_POS: [number, number] = [200, 52];

// 장식 색: 금박, 직인 빨강, 눈 은빛을 돌아가며
const ORNAMENT_FILLS = [
  "radial-gradient(circle at 35% 30%, #f6e3ae, #c8a04b 55%, #7d5e1f)",
  "radial-gradient(circle at 35% 30%, #f29b92, #b42a22 55%, #5e120d)",
  "radial-gradient(circle at 35% 30%, #ffffff, #dfe5e1 55%, #8fa39a)",
];

const pct = ([x, y]: [number, number]) => ({ left: `${x / 4}%`, top: `${(y / 560) * 100}%` });

type Props = {
  groups: RosterGroup[];
  starGroup: RosterGroup | null;
  viewerId: number;
  initialGroupId: number | null;
  writingOpen: boolean;
};

export function RosterTree({ groups, starGroup, viewerId, initialGroupId, writingOpen }: Props) {
  const all = starGroup ? [starGroup, ...groups] : groups;
  const [selectedId, setSelectedId] = useState(initialGroupId ?? all[0]?.id ?? null);
  const panelRef = useRef<HTMLElement>(null);
  const selected = all.find((g) => g.id === selectedId) ?? null;

  function select(id: number) {
    setSelectedId(id);
    // 폰·태블릿 세로(한 칸 배치)에서는 명단이 트리 아래에 있으므로 그쪽으로 내려간다
    if (window.innerWidth < 1024) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() =>
        panelRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }),
      );
    }
  }

  return (
    <div className="mt-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-14">
      <div className="relative mx-auto aspect-[400/560] w-full max-w-[420px]">
        <svg viewBox="0 0 400 560" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="178" y="448" width="44" height="58" rx="4" fill="#4a3424" />
          <polygon
            points="200,236 382,452 18,452"
            fill="#163a31"
            stroke="#2c5a4c"
            strokeWidth="2"
          />
          <polygon
            points="200,138 342,322 58,322"
            fill="#1b4439"
            stroke="#2c5a4c"
            strokeWidth="2"
          />
          <polygon points="200,66 302,204 98,204" fill="#215043" stroke="#2c5a4c" strokeWidth="2" />
          {/* 금박 줄 장식 */}
          <path
            d="M120 176 Q200 214 282 170"
            fill="none"
            stroke="#c8a04b"
            strokeWidth="3"
            opacity="0.8"
          />
          <path
            d="M84 290 Q200 342 318 282"
            fill="none"
            stroke="#c8a04b"
            strokeWidth="3"
            opacity="0.8"
          />
          <path
            d="M50 414 Q200 474 352 406"
            fill="none"
            stroke="#c8a04b"
            strokeWidth="3"
            opacity="0.8"
          />
        </svg>

        {starGroup && (
          <button
            type="button"
            onClick={() => select(starGroup.id)}
            aria-pressed={selectedId === starGroup.id}
            aria-label={`${starGroup.name} 명단`}
            style={pct(STAR_POS)}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full p-1"
          >
            <svg
              viewBox="0 0 100 100"
              className={`tree-star size-14 sm:size-16 ${selectedId === starGroup.id ? "scale-110" : ""}`}
              aria-hidden
            >
              <polygon
                points="50,4 61,37 96,37 68,58 78,92 50,72 22,92 32,58 4,37 39,37"
                fill="#e2c98a"
                stroke="#fff6d8"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
            <span className="-mt-1 rounded-sm bg-pine/70 px-1.5 text-xs font-semibold text-gilt-soft">
              {starGroup.name}
            </span>
          </button>
        )}

        {groups.map((g, i) => {
          const slot = ORNAMENT_SLOTS[i % ORNAMENT_SLOTS.length];
          const active = selectedId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => select(g.id)}
              aria-pressed={active}
              aria-label={`${g.name} 명단`}
              style={pct(slot)}
              className="absolute flex -translate-x-1/2 -translate-y-[30%] flex-col items-center rounded-xl p-1"
            >
              <span className="h-1.5 w-3 rounded-t-sm bg-[#d9c48f]" aria-hidden />
              <span
                aria-hidden
                style={{ background: ORNAMENT_FILLS[i % ORNAMENT_FILLS.length] }}
                className={`block size-11 rounded-full shadow-[0_6px_14px_-4px_rgb(0_0_0/0.7)] transition-transform sm:size-12 ${
                  active ? "scale-110 ring-[3px] ring-gilt-soft ring-offset-2 ring-offset-pine" : ""
                }`}
              />
              <span className="mt-2 rounded-sm bg-pine/70 px-1.5 text-xs font-semibold text-snow sm:text-sm">
                {g.name}
              </span>
            </button>
          );
        })}
      </div>

      <section ref={panelRef} className="mt-8 scroll-mt-4 lg:mt-4" aria-live="polite">
        {selected && (
          <>
            <h2 className="font-serif text-2xl font-extrabold text-snow">
              {selected.name}
              <span className="ml-2 font-sans text-base font-normal text-frost/70">
                {selected.members.length}명
              </span>
            </h2>
            <ul className="mt-4 divide-y divide-fir-line border-y border-fir-line">
              {selected.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="font-serif text-lg font-extrabold text-snow">{m.name}</span>
                    {m.required && (
                      <span className="ml-2 text-xs font-semibold text-gilt">꼭 써야 할 사람</span>
                    )}
                    {m.written && <span className="ml-2 text-xs text-frost/60">작성함</span>}
                  </span>
                  {m.id === viewerId ? (
                    <span className="py-2.5 text-sm text-frost/50">나</span>
                  ) : (
                    writingOpen && (
                      <Link
                        href={`/write?to=${m.id}`}
                        className={
                          m.written
                            ? "rounded-md px-3 py-2.5 text-sm text-frost/80 underline-offset-4 hover:underline"
                            : "rounded-md border border-gilt px-4 py-2.5 text-sm font-semibold text-gilt hover:bg-gilt hover:text-pine"
                        }
                      >
                        {m.written ? "고치기" : "쓰기"}
                      </Link>
                    )
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
