// 시상식 화면(/, /awards) 공개 시각 (DECISIONS.md 2026-12-18). 이 시각 전에는 집계 화면(/results)으로 보낸다.

export const REVEAL_AT = new Date("2026-12-18T18:00:00+09:00");

export function isCeremonyRevealed(now = Date.now()) {
  return now >= REVEAL_AT.getTime();
}
