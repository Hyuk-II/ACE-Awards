"use client";

import { useEffect, useRef } from "react";

// 화면 오른쪽에서 밀려 나오는 패널. 국 명단, 꼭 쓸 사람 목록에 같이 쓴다.
// 닫힌 동안에는 inert로 두어 키보드·화면 낭독기가 들어가지 않는다.

type Props = {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  /** 화면 낭독기용 이름 (title이 글자가 아닐 때) */
  label: string;
  children: React.ReactNode;
};

export function SideDrawer({ open, onClose, title, label, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        aria-hidden
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute inset-y-0 right-0 flex w-[min(88vw,26rem)] flex-col border-l border-gilt/40 bg-night transition-[translate,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
          open
            ? "translate-x-0 shadow-[-18px_0_40px_-12px_rgb(0_0_0/0.7)]"
            : "translate-x-full shadow-none"
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-dusk-line px-5 pb-4 pt-5">
          <div className="min-w-0">{title}</div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="-mr-2 -mt-1 shrink-0 rounded-md px-3 py-2.5 text-sm text-frost/80 hover:text-paper"
          >
            닫기
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-8">{children}</div>
      </aside>
    </div>
  );
}
