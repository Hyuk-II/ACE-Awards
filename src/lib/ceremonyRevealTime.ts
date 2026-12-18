// 시상식 화면(/, /awards) 공개 시각 (DECISIONS.md 2026-12-18). 이 시각 전에는 집계 화면(/results)으로 보낸다.

export const REVEAL_AT = new Date("2026-12-18T18:00:00+09:00");

// true면 공개 시각이 지나도 시상식 화면을 열지 않는다 (사용자 요청으로 잠시 멈춤, 2026-12-18). 다시 열려면 false로 바꿔 배포한다.
export const REVEAL_PAUSED = true;

export function isCeremonyRevealed(now = Date.now()) {
  return !REVEAL_PAUSED && now >= REVEAL_AT.getTime();
}
