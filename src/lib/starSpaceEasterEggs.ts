// 메인 별 공간 이스터에그 (DECISIONS.md 2026-12-03): 국방부(군바리) 비행기 불빛을 누르면 수송기가 이름표를 떨어뜨리고,
// 헤더 ACE 로고를 누르면 별 전부가 모여 ACE 로고가 된다.
// 발견하면 easter_egg_events에 기록한다 (src/app/actions/easterEggActions.ts).

/** 기록하는 이스터에그 종류와 관리자 화면 이름 */
export const EASTER_EGGS = {
  plane_drop: "국방부 비행기",
  ace_logo: "ACE 로고",
} as const;
export type EasterEggKind = keyof typeof EASTER_EGGS;

export function isEasterEggKind(v: unknown): v is EasterEggKind {
  return typeof v === "string" && Object.hasOwn(EASTER_EGGS, v);
}

/** 헤더 로고를 누를 때 보내는 브라우저 이벤트 이름 */
export const LOGO_TAP_EVENT = "ace:logo-tap";
