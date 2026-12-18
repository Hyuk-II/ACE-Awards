// 주루마블 한 번 던진 결과를 화면 문구로 (진행 화면과 참여자 폰이 같이 쓴다)
import { BOARD_CELLS, LAPS_TO_FINISH } from "./partyBoardCells";
import type { MoveEvent } from "./partyMove";

/** 큰 글씨 한 줄 (걸린 칸이나 카드) */
export function eventHeadline(e: MoveEvent): string {
  if (e.finished) return "완주!";
  const cell = BOARD_CELLS[e.to];
  return cell.sub && e.to === 0 ? cell.sub : cell.text;
}

/** 작은 글씨 설명 */
export function eventDetail(e: MoveEvent, pot: number): string[] {
  const lines: string[] = [];
  if (e.passedStart && !e.finished) lines.push("START 통과");
  if (e.movedBack) lines.push(`${BOARD_CELLS[e.landed].text} → ${e.roll}칸 뒤로`);
  if (e.finished) lines.push(`${LAPS_TO_FINISH}바퀴 완주`);
  if (e.potDrunk !== null) lines.push(`적립된 ${e.potDrunk}잔 마셔`);
  if (!e.finished && BOARD_CELLS[e.to].kind === "pot") lines.push(`적립 ${pot}잔`);
  return lines;
}
