"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { RosterGroup } from "@/lib/participantQueries";
import { ChristmasTree3D } from "./ChristmasTree3D";
import { SideDrawer } from "./SideDrawer";

// 메인 화면: 3D 트리의 장식 하나가 국 하나, 맨 위 별이 군바리.
// 장식이나 아래 국 버튼을 누르면 오른쪽 패널에 그 국 명단과 쓰기 버튼이 나온다.

type Props = {
  groups: RosterGroup[];
  starGroup: RosterGroup | null;
  viewerId: number;
  writingOpen: boolean;
};

export function RosterTree({ groups, starGroup, viewerId, writingOpen }: Props) {
  const all = starGroup ? [starGroup, ...groups] : groups;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const selected = all.find((g) => g.id === selectedId) ?? null;

  const select = useCallback((id: number) => {
    setSelectedId(id);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <ChristmasTree3D
        ornaments={groups.map((g) => ({ id: g.id, label: g.name }))}
        star={starGroup ? { id: starGroup.id, label: starGroup.name } : null}
        selectedId={open ? selectedId : null}
        onSelect={select}
        paused={open}
      />

      <nav
        aria-label="국 고르기"
        className="mx-auto mt-4 flex max-w-xl flex-wrap justify-center gap-2"
      >
        {all.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => select(g.id)}
            aria-label={`${g.name} 명단`}
            className={`flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold ${
              open && selectedId === g.id
                ? "border-gilt bg-gilt text-pine"
                : "border-fir-line text-frost hover:border-gilt hover:text-snow"
            }`}
          >
            {g === starGroup && (
              <svg viewBox="0 0 100 100" className="size-3.5" aria-hidden>
                <polygon
                  points="50,4 61,37 96,37 68,58 78,92 50,72 22,92 32,58 4,37 39,37"
                  fill="currentColor"
                />
              </svg>
            )}
            {g.name}
          </button>
        ))}
      </nav>

      <SideDrawer
        open={open && selected !== null}
        onClose={close}
        label={selected ? `${selected.name} 명단` : "명단"}
        title={
          selected && (
            <p className="font-serif text-2xl font-extrabold text-snow">
              {selected.name}
              <span className="ml-2 font-sans text-base font-normal text-frost/70">
                {selected.members.length}명
              </span>
            </p>
          )
        }
      >
        {selected && (
          <ul className="mt-2 divide-y divide-fir-line">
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
        )}
      </SideDrawer>
    </>
  );
}
