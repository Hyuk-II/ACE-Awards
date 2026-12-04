// 메인 별 공간에서 국을 부르는 짧은 이름. "기획국" → "기획", 군바리 그룹은 "국방부" (DECISIONS.md 2026-12-03).
// 화면에서만 바꾸고 DB 그룹 이름은 그대로 둔다.

export const BELT_SKY_LABEL = "국방부";

export function skyGroupLabel(name: string, isBelt: boolean) {
  if (isBelt) return BELT_SKY_LABEL;
  return name.length > 1 && name.endsWith("국") ? name.slice(0, -1) : name;
}
