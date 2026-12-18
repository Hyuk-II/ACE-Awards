// 주루마블 한 번 던졌을 때 말이 어디로 가는지 (DB와 무관한 순수 함수, partyMove.test.ts)
import { BOARD_CELLS, LAPS_TO_FINISH } from "./partyBoardCells";

export type TeamPiece = { position: number; laps: number };

export type MoveEvent = {
  roll: number;
  from: number;
  /** 주사위만큼 간 칸 (뒤로 가는 칸이면 뒤로 가기 전) */
  landed: number;
  /** 마지막에 멈춘 칸 */
  to: number;
  movedBack: boolean;
  passedStart: boolean;
  finished: boolean;
  /** 적립 마셔 칸에서 마신 잔 수 */
  potDrunk: number | null;
};

const N = BOARD_CELLS.length;

export function applyRoll(
  piece: TeamPiece,
  roll: number,
  pot: number,
): { piece: TeamPiece; pot: number; event: MoveEvent } {
  const base = {
    roll,
    from: piece.position,
    movedBack: false,
    passedStart: false,
    finished: false,
    potDrunk: null,
  };

  let laps = piece.laps;
  let pos = piece.position + roll;
  let passedStart = false;
  if (pos >= N) {
    pos -= N;
    laps += 1;
    passedStart = true;
  }
  const landed = pos;
  let movedBack = false;
  if (BOARD_CELLS[pos].kind === "back") {
    pos -= roll;
    movedBack = true;
    if (pos < 0) {
      pos += N;
      laps -= 1;
    }
  }
  const finished = laps >= LAPS_TO_FINISH;
  if (finished) pos = 0;

  const kind = BOARD_CELLS[pos].kind;
  let potDrunk: number | null = null;
  if (!finished && kind === "pot") pot += 1;
  if (!finished && kind === "potDrink") {
    potDrunk = pot;
    pot = 0;
  }
  return {
    piece: { position: pos, laps },
    pot,
    event: {
      ...base,
      landed,
      to: pos,
      movedBack,
      passedStart,
      finished,
      potDrunk,
    },
  };
}
