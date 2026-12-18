// 시상식 화면(/, /awards) 공개 여부 (DECISIONS.md 2026-12-18). 공개 전에는 집계 화면(/results)으로 보낸다.

export const REVEAL_AT = new Date("2026-12-18T18:00:00+09:00");

// "open": 시각과 상관없이 공개, "scheduled": REVEAL_AT부터 공개, "paused": 시각이 지나도 공개하지 않음
export const REVEAL_MODE: "open" | "scheduled" | "paused" = "scheduled";

export function isCeremonyRevealed(now = Date.now()) {
  if (REVEAL_MODE === "open") return true;
  if (REVEAL_MODE === "paused") return false;
  return now >= REVEAL_AT.getTime();
}
