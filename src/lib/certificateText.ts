// 상장에 들어가는 고정 문구. 시상식 날짜와 수여자가 정해지면 여기만 고친다 (DECISIONS.md 2026-12-18).

export const CEREMONY_YEAR = 2026;
export const CERTIFICATE_DATE = "2026년 12월";
export const CERTIFICATE_ISSUER = "첨단융합대학 학생회장";
/** 수여자 직인 이미지 (사용자가 준 첨단융합대학 학생회 직인) */
export const SEAL_IMAGE = "/ceremony-seal.png";

/** "제 2026-07 호". 한 사람이 여러 상을 받으면 "제 2026-07-2 호" */
export function certificateNumber(position: number, awardIndex: number, awardCount: number) {
  const base = `${CEREMONY_YEAR}-${String(position).padStart(2, "0")}`;
  return `제 ${awardCount > 1 ? `${base}-${awardIndex + 1}` : base} 호`;
}

/** 이유 글자 수에 맞춘 본문 크기(상장 폭에 대한 비율, cqw). 길수록 작게 해서 한 장에 들어가게 한다.
 *  줄바꿈은 그 줄의 남은 칸을 비우므로 한 번에 20자로 센다. 250자(줄바꿈 1번)까지 한 장에 들어간다 (NOTES.md) */
export function reasonFontSize(reason: string) {
  const n = reason.length + (reason.match(/\n/g)?.length ?? 0) * 20;
  if (n <= 70) return 4.3;
  if (n <= 130) return 3.8;
  if (n <= 190) return 3.3;
  if (n <= 240) return 2.95;
  return 2.7;
}
