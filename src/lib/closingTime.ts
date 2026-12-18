// 작성 마감 시각. 이 시각부터 참여자 화면은 시상식 화면(/)으로 가고, 저장이 막힌다 (DECISIONS.md 2026-12-16, 2026-12-18).
// 관리자 화면(/admin)과 로그인 화면(/login)과 시상식 화면(/, /awards)은 계속 열린다.

export const CLOSE_AT = new Date("2026-12-17T00:00:00+09:00");

export function isPastClose(now = Date.now()) {
  return now >= CLOSE_AT.getTime();
}
