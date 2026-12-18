"use client";

import { useState } from "react";
import type { CeremonyAward } from "@/lib/ceremonyQueries";

// "함께 받은 상": 상 이름 목록. 누르면 상장 양식 없이 상 이름과 이유만 아래에 펼친다 (작성자는 없다).

export function OtherAwardList({ awards }: { awards: CeremonyAward[] }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const opened = awards.find((a) => a.id === openId) ?? null;

  return (
    <section className="mt-10 text-center">
      <h2 className="mr-[-0.3em] text-sm tracking-[0.3em] text-gilt-soft">함께 받은 상</h2>
      <ul className="mt-4 flex flex-wrap justify-center gap-2">
        {awards.map((a) => {
          const on = a.id === openId;
          return (
            <li key={a.id}>
              <button
                type="button"
                aria-expanded={on}
                onClick={() => setOpenId(on ? null : a.id)}
                className={`min-h-10 rounded-full border px-4 font-serif text-sm font-extrabold transition ${
                  on
                    ? "border-gilt bg-gilt/15 text-gilt"
                    : "border-gilt/35 text-paper hover:border-gilt/70"
                }`}
              >
                {a.title}
              </button>
            </li>
          );
        })}
      </ul>
      {opened && (
        <div
          key={opened.id}
          className="certificate-reveal mx-auto mt-5 max-w-lg rounded-md border border-gilt/30 bg-night/80 px-5 py-5 text-left"
        >
          <p className="font-serif text-lg font-extrabold text-gilt">{opened.title}</p>
          <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-frost">
            {opened.reason}
          </p>
        </div>
      )}
    </section>
  );
}
