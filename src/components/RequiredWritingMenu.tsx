"use client";

import Link from "next/link";
import { useState } from "react";
import type { RequiredTarget } from "@/lib/participantQueries";
import { SealMark } from "./SealMark";
import { SideDrawer } from "./SideDrawer";

// 헤더의 "필수 작성" 버튼. 빨간 점 안 숫자 = 아직 안 쓴 필수 인원.
// 누르면 오른쪽 패널에 필수 작성 명단과 쓰기 버튼이 나온다.
// 링크를 누르면 패널을 닫는다: Next가 이전 화면 상태를 보존해서, 저장 후 돌아왔을 때 열린 채로 남기 때문이다.

type Props = { required: RequiredTarget[]; writingOpen: boolean };

export function RequiredWritingMenu({ required, writingOpen }: Props) {
  const [open, setOpen] = useState(false);
  const remaining = required.filter((t) => !t.written).length;
  const showBadge = writingOpen && remaining > 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`필수 작성${showBadge ? `, ${remaining}명 미작성` : ""}`}
        className={`relative rounded-md py-2.5 pl-2 text-sm font-semibold text-gilt-soft hover:text-paper ${showBadge ? "pr-5" : "pr-2"}`}
      >
        필수 작성
        {showBadge && (
          <span
            aria-hidden
            className="absolute -right-1.5 top-0.5 flex size-5 items-center justify-center rounded-full bg-[#e0392d] text-[11px] font-bold leading-none text-white shadow-[0_0_0_2px_var(--color-night)]"
          >
            {remaining}
          </span>
        )}
      </button>

      <SideDrawer
        open={open}
        onClose={() => setOpen(false)}
        label="필수 작성 대상"
        title={
          <>
            <p className="font-serif text-2xl font-extrabold text-paper">필수 작성 대상</p>
            <p className="mt-1 text-sm text-frost/80">
              {required.length}명 중 {required.length - remaining}명 작성
            </p>
          </>
        }
      >
        {required.length === 0 ? (
          <p className="mt-5 text-sm text-frost/70">배정된 필수 작성 대상이 없습니다.</p>
        ) : (
          <ul className="mt-2 divide-y divide-dusk-line">
            {required.map((t) => (
              <li key={t.targetId} className="flex items-center gap-3 py-3">
                <SealMark stamped={t.written} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-lg font-extrabold text-paper">
                    {t.name}
                  </span>
                  <span className="text-xs text-frost/60">
                    {t.written ? "작성 완료" : "미작성"}
                  </span>
                </span>
                {writingOpen && (
                  <Link
                    href={`/write?to=${t.targetId}`}
                    onClick={() => setOpen(false)}
                    className={
                      t.written
                        ? "rounded-md px-3 py-2.5 text-sm text-frost/80 underline-offset-4 hover:underline"
                        : "rounded-md bg-gilt px-4 py-2.5 text-sm font-semibold text-night hover:bg-gilt-soft"
                    }
                  >
                    {t.written ? "수정" : "작성"}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
        <Link
          href="/me"
          onClick={() => setOpen(false)}
          className="mt-6 inline-block py-2.5 text-sm text-frost/80 underline underline-offset-4 hover:text-paper"
        >
          작성한 문구
        </Link>
      </SideDrawer>
    </>
  );
}
