// 별자리 이름표 폭 어림 (확대 정도와 이름표 자리를 정할 때 쓴다)

/** 이름 글자 수로 이름표 폭을 어림한다 (한글 14px, 좌우 여백 24px, ✓ 14px). 작은 이름표는 13px·16px·12px */
export function estimateTagWidth(name: string, withCheck: boolean, compact = false) {
  return compact
    ? Math.max(48, 16 + [...name].length * 13 + (withCheck ? 12 : 0))
    : Math.max(56, 24 + [...name].length * 14 + (withCheck ? 14 : 0));
}
