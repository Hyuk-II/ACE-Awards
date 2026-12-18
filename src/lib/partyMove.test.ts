import { describe, expect, it } from "vitest";
import { BOARD_CELLS, BOARD_COLS, BOARD_ROWS, cellGridSpot } from "./partyBoardCells";
import { applyRoll, walkPath } from "./partyMove";

const at = (position: number, laps = 0) => ({ position, laps });
const indexOf = (kind: string) => BOARD_CELLS.findIndex((c) => c.kind === kind);

describe("applyRoll", () => {
  it("눈만큼 앞으로 간다", () => {
    const r = applyRoll(at(0), 3, 0);
    expect(r.piece).toEqual(at(3));
    expect(r.event.to).toBe(3);
  });

  it("START를 지나면 바퀴 수가 늘고, 3바퀴째에 완주한다", () => {
    const r = applyRoll(at(BOARD_CELLS.length - 2), 4, 0);
    expect(r.piece.laps).toBe(1);
    expect(r.piece.position).toBe(2);
    expect(r.event.passedStart).toBe(true);
    const done = applyRoll(at(BOARD_CELLS.length - 1, 2), 1, 0);
    expect(done.event.finished).toBe(true);
    expect(done.piece.laps).toBe(3);
  });

  it("뒤로 가는 칸에 걸리면 던진 눈만큼 뒤로 간다", () => {
    const back = indexOf("back");
    const r = applyRoll(at(back - 2), 2, 0);
    expect(r.event.landed).toBe(back);
    expect(r.event.movedBack).toBe(true);
    expect(r.piece.position).toBe(back - 2);
  });

  it("적립 칸은 잔을 쌓고, 적립 마셔 칸은 쌓인 잔을 비운다", () => {
    const pot = indexOf("pot");
    expect(applyRoll(at(pot - 1), 1, 2).pot).toBe(3);
    const drink = indexOf("potDrink");
    const r = applyRoll(at(drink - 1), 1, 3);
    expect(r.pot).toBe(0);
    expect(r.event.potDrunk).toBe(3);
  });
});

describe("cellGridSpot", () => {
  it("26칸이 9×6 판의 가장자리를 겹치지 않고 한 바퀴 돈다", () => {
    expect(BOARD_CELLS.length).toBe(2 * (BOARD_COLS + BOARD_ROWS) - 4);
    const spots = BOARD_CELLS.map((_, i) => cellGridSpot(i));
    expect(new Set(spots.map((s) => `${s.row},${s.col}`)).size).toBe(BOARD_CELLS.length);
    expect(spots[0]).toEqual({ row: 5, col: 0 });
    expect(spots[5]).toEqual({ row: 0, col: 0 });
    expect(spots[13]).toEqual({ row: 0, col: 8 });
    expect(spots[18]).toEqual({ row: 5, col: 8 });
    expect(spots[25]).toEqual({ row: 5, col: 1 });
    for (const s of spots)
      expect(s.row === 0 || s.row === 5 || s.col === 0 || s.col === 8).toBe(true);
  });
});

describe("walkPath", () => {
  it("앞으로 한 칸씩, START를 지나면 0부터", () => {
    const { event } = applyRoll({ position: BOARD_CELLS.length - 2, laps: 0 }, 3, 0);
    expect(walkPath(event)).toEqual([BOARD_CELLS.length - 1, 0, 1]);
  });
  it("뒤로 가는 칸이면 갔다가 같은 수만큼 되돌아온다", () => {
    const back = BOARD_CELLS.findIndex((c) => c.kind === "back");
    const { event } = applyRoll({ position: back - 2, laps: 0 }, 2, 0);
    expect(walkPath(event)).toEqual([back - 1, back, back - 1, back - 2]);
  });
});
