// 뒷풀이 주루마블 판 (DECISIONS.md 2026-12-18). 받은 판 이미지를 우리 학생회에 맞게 고친 문구.
// 칸은 START(0)부터 말이 가는 순서: 왼쪽 위로 → 위쪽 오른쪽으로 → 오른쪽 아래로 → 아래쪽 왼쪽으로.
// 문구를 바꾸려면 여기만 고친다. kind는 말의 움직임이나 적립에 영향을 주는 칸만 표시한다.

export type CellKind = "plain" | "back" | "hell" | "pot" | "potDrink";
export type CellColor = "cream" | "amber" | "green" | "sky" | "red";

export type BoardCell = { text: string; sub?: string; kind: CellKind; color: CellColor };

export const BOARD_CELLS: BoardCell[] = [
  { text: "START", sub: "다 마셔", kind: "plain", color: "sky" },
  { text: "국장 다 마셔", kind: "plain", color: "cream" },
  { text: "MC 마셔", kind: "plain", color: "amber" },
  { text: "23학번 이상 마셔", kind: "plain", color: "cream" },
  { text: "회장단 마셔", kind: "plain", color: "cream" },
  { text: "커플 마셔", kind: "plain", color: "amber" },
  { text: "23학번 아래 마셔", kind: "plain", color: "cream" },
  { text: "주사위 던진만큼 뒤로", kind: "back", color: "green" },
  { text: "지목 조 마셔", kind: "plain", color: "sky" },
  { text: "상 3개 이상 받은 사람 마셔", kind: "plain", color: "cream" },
  { text: "우리 제외 한 잔", kind: "plain", color: "cream" },
  { text: "적립", kind: "pot", color: "cream" },
  { text: "랜덤 게임", kind: "plain", color: "green" },
  { text: "지옥문", kind: "hell", color: "amber" },
  { text: "적립 마셔", kind: "potDrink", color: "cream" },
  { text: "주사위 걸린 조 마셔", kind: "plain", color: "cream" },
  { text: "랜덤 게임", kind: "plain", color: "amber" },
  { text: "군필 다 마셔", kind: "plain", color: "sky" },
  { text: "26 마셔", sub: "나이, 학번", kind: "plain", color: "cream" },
  { text: "다 마셔", kind: "plain", color: "red" },
];

/** 지옥문에 멈춘 조가 다음에 던진 눈으로 걸리는 가운데 카드 (1이면 첫 카드) */
export const HELL_CARDS = ["1잔", "휴식", "3잔", "의리주", "주사위만큼 마셔", "술"];

export const LAPS_TO_FINISH = 3;

/** 판의 7×5 칸에서 칸 번호의 자리 (행, 열). 0행이 위 */
export function cellGridSpot(index: number): { row: number; col: number } {
  if (index <= 4) return { row: 4 - index, col: 0 };
  if (index <= 10) return { row: 0, col: index - 4 };
  if (index <= 14) return { row: index - 10, col: 6 };
  return { row: 4, col: 6 - (index - 14) };
}
