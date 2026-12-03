// 메인 트리 이스터에그 판정 (DECISIONS.md 2026-12-03).
// 내가 쓴 만큼 밝아짐, 필수 완료 축하, 별 연타 불꽃, 국 순례, 내 빛 걸기, 새벽 접속, ACE 로고, 마지막 날.
// 받은 문구 수는 쓰지 않는다 (익명성).
// 발견하면 easter_egg_events에 기록한다 (src/app/actions/easterEggActions.ts).

/** 기록하는 이스터에그 종류와 관리자 화면 이름 */
export const EASTER_EGGS = {
  tree_full: "트리 꽉 채움",
  required_celebration: "필수 완료 축하",
  star_fireworks: "별 연타 불꽃",
  group_tour: "국 순례",
  light_hung: "내 빛 걸기",
  dawn_visit: "새벽 접속",
  ace_logo: "ACE 로고",
  last_day: "마지막 날",
} as const;
export type EasterEggKind = keyof typeof EASTER_EGGS;

export function isEasterEggKind(v: unknown): v is EasterEggKind {
  return typeof v === "string" && Object.hasOwn(EASTER_EGGS, v);
}

/** A: 이만큼 쓰면 트리가 꽉 찬다 */
export const FULL_TREE_WRITTEN_COUNT = 8;
const MIN_FILL = 0.35;

/** A: 내가 쓴 문구 수 → 트리 밝기 0.35 ~ 1 */
export function treeFillForWrittenCount(written: number) {
  const k = Math.min(Math.max(written, 0), FULL_TREE_WRITTEN_COUNT) / FULL_TREE_WRITTEN_COUNT;
  return MIN_FILL + (1 - MIN_FILL) * k;
}

/** B: 필수 배정이 있고 모두 썼는가 */
export function isRequiredAllWritten(required: { written: boolean }[]) {
  return required.length > 0 && required.every((r) => r.written);
}

/** D: 별을 이 간격 안에 이 횟수만큼 누르면 불꽃 */
export const STAR_COMBO_TAPS = 7;
export const STAR_COMBO_GAP_MS = 450;

/** 브라우저 저장소 키 (보는 사람마다 따로) */
export const treeFillStorageKey = (viewerId: number) => `ace-tree-fill:${viewerId}`;
export const requiredCelebratedStorageKey = (viewerId: number) =>
  `ace-required-celebrated:${viewerId}`;

/** 국 순례: 열어본 국 목록 (보는 사람마다 따로) */
export const toursStorageKey = (viewerId: number) => `ace-tour-opened:${viewerId}`;
export const tourDoneStorageKey = (viewerId: number) => `ace-tour-done:${viewerId}`;

/** 국 순례: 모든 국을 한 번씩 열었는가 */
export function isTourComplete(opened: Iterable<number>, groupIds: number[]) {
  const set = new Set(opened);
  return groupIds.length > 0 && groupIds.every((id) => set.has(id));
}

/** 내 빛 걸기: 지난번 트리에 걸린 내 빛 개수 */
export const hungLightsStorageKey = (viewerId: number) => `ace-hung-lights:${viewerId}`;

/** 한국 시각의 월·일·시 (보는 사람 기기 시간대와 관계없이) */
export function seoulParts(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { month: get("month"), day: get("day"), hour: get("hour") };
}

/** 새벽 접속: 한국 시각 0시 ~ 4시 59분 */
export function isDawnInSeoul(d: Date) {
  return seoulParts(d).hour < 5;
}

/** 마지막 날: 한국 시각 12월 18일 */
export const LAST_DAY = { month: 12, day: 18 };
export function isLastDayInSeoul(d: Date) {
  const { month, day } = seoulParts(d);
  return month === LAST_DAY.month && day === LAST_DAY.day;
}

/** 하루 한 번만 기록하는 이스터에그의 저장소 키 (한국 날짜 기준) */
export function dailyEggStorageKey(egg: EasterEggKind, viewerId: number, d: Date) {
  const { month, day } = seoulParts(d);
  return `ace-egg:${egg}:${viewerId}:${month}-${day}`;
}

/** ACE 로고: 키보드로 A·C·E를 차례로, 또는 헤더 로고를 연달아 이만큼 누르면 */
export const ACE_SEQUENCE = "ace";
export const LOGO_TAPS = 5;
export const LOGO_TAP_GAP_MS = 600;

/** 지금까지 맞춘 글자 수와 새로 누른 키 → 새 진행도 (다 맞추면 ACE_SEQUENCE.length) */
export function nextAceProgress(progress: number, key: string) {
  const k = key.toLowerCase();
  if (k === ACE_SEQUENCE[progress]) return progress + 1;
  return k === ACE_SEQUENCE[0] ? 1 : 0;
}

/** 헤더 로고를 누를 때 보내는 브라우저 이벤트 이름 */
export const LOGO_TAP_EVENT = "ace:logo-tap";
