// 작성 마감 시각. 이 시각부터 참여자는 어느 주소로 들어와도 집계 화면(/results)으로 가고, 저장이 막힌다 (DECISIONS.md 2026-12-16).
// 관리자 화면(/admin)과 관리자 로그인("/?admin")은 계속 열린다.

export const CLOSE_AT = new Date("2026-12-17T00:00:00+09:00");

export function isPastClose(now = Date.now()) {
  return now >= CLOSE_AT.getTime();
}
