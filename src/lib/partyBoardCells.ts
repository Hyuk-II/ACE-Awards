// 뒷풀이 주루마블 판 (DECISIONS.md 2026-12-18). 받은 판 이미지를 우리 학생회에 맞게 고친 문구.
// 9×6 판의 가장자리 26칸. 칸은 START(0)부터 말이 가는 순서: 왼쪽 위로 → 위쪽 오른쪽으로 → 오른쪽 아래로 → 아래쪽 왼쪽으로.
// 문구를 바꾸려면 여기만 고친다. kind는 말의 움직임이나 적립에 영향을 주는 칸만 표시한다.

export type CellKind = "plain" | "back" | "pot" | "potDrink";
/** 칸 색. team0~4는 조 순서(기획·복지·사무·총무·홍보)의 조 색 */
export type CellColor =
  | "paper"
  | "start"
  | "red"
  | "game"
  | "move"
  | "pot"
  | "team0"
  | "team1"
  | "team2"
  | "team3"
  | "team4";

export type BoardCell = { text: string; sub?: string; kind: CellKind; color: CellColor };

export const BOARD_COLS = 9;
export const BOARD_ROWS = 6;

export const BOARD_CELLS: BoardCell[] = [
  { text: "START", sub: "다 마셔", kind: "plain", color: "start" },
  { text: "국장 다 마셔", kind: "plain", color: "paper" },
  { text: "기획국 마셔", kind: "plain", color: "team0" },
  { text: "MC 마셔", kind: "plain", color: "paper" },
  { text: "23학번 이상 마셔", kind: "plain", color: "paper" },
  { text: "회장단 마셔", kind: "plain", color: "paper" },
  { text: "복지국 마셔", kind: "plain", color: "team1" },
  { text: "커플 마셔", kind: "plain", color: "paper" },
  { text: "23학번 아래 마셔", kind: "plain", color: "paper" },
  { text: "주사위 던진만큼 뒤로", kind: "back", color: "move" },
  { text: "지목 조 마셔", kind: "plain", color: "game" },
  { text: "사무국 마셔", kind: "plain", color: "team2" },
  { text: "상 3개 이상 받은 사람 마셔", kind: "plain", color: "paper" },
  { text: "우리 제외 한 잔", kind: "plain", color: "paper" },
  { text: "적립", kind: "pot", color: "pot" },
  { text: "랜덤 게임", kind: "plain", color: "game" },
  { text: "총무국 마셔", kind: "plain", color: "team3" },
  { text: "우리 조 원샷", kind: "plain", color: "red" },
  { text: "적립 마셔", kind: "potDrink", color: "pot" },
  { text: "주사위 걸린 조 마셔", kind: "plain", color: "game" },
  { text: "홍보국 마셔", kind: "plain", color: "team4" },
  { text: "랜덤 게임", kind: "plain", color: "game" },
  { text: "군필 다 마셔", kind: "plain", color: "paper" },
  { text: "다 같이 건배", kind: "plain", color: "paper" },
  { text: "26 마셔", sub: "나이, 학번", kind: "plain", color: "paper" },
  { text: "다 마셔", kind: "plain", color: "red" },
];

export const LAPS_TO_FINISH = 3;

/** 판에서 칸 번호의 자리 (행, 열, 0부터). 0행이 위 */
export function cellGridSpot(index: number): { row: number; col: number } {
  const lastRow = BOARD_ROWS - 1;
  const lastCol = BOARD_COLS - 1;
  if (index <= lastRow) return { row: lastRow - index, col: 0 };
  if (index <= lastRow + lastCol) return { row: 0, col: index - lastRow };
  if (index <= 2 * lastRow + lastCol) return { row: index - lastRow - lastCol, col: lastCol };
  return { row: lastRow, col: lastCol - (index - 2 * lastRow - lastCol) };
}
