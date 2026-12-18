import { describe, expect, it } from "vitest";
import { BOARD_CELLS, cellGridSpot } from "./partyBoardCells";
import { applyRoll } from "./partyMove";

const at = (position: number, laps = 0, hellPending = false) => ({ position, laps, hellPending });
const indexOf = (kind: string) => BOARD_CELLS.findIndex((c) => c.kind === kind);

describe("applyRoll", () => {
  it("눈만큼 앞으로 간다", () => {
    const r = applyRoll(at(0), 3, 0);
    expect(r.piece).toEqual(at(3));
    expect(r.event.to).toBe(3);
  });

  it("START를 지나면 바퀴 수가 늘고, 3바퀴째에 완주한다", () => {
    const r = applyRoll(at(18), 4, 0);
    expect(r.piece.laps).toBe(1);
    expect(r.piece.position).toBe(2);
    expect(r.event.passedStart).toBe(true);
    const done = applyRoll(at(19, 2), 1, 0);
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

  it("지옥문에 멈추면 다음 주사위는 가운데 카드로 가고 말은 지옥문에 남는다", () => {
    const hell = indexOf("hell");
    const stop = applyRoll(at(hell - 1), 1, 0);
    expect(stop.piece.hellPending).toBe(true);
    const next = applyRoll(stop.piece, 4, 0);
    expect(next.event.hellCard).toBe(3);
    expect(next.piece).toEqual(at(hell));
    const after = applyRoll(next.piece, 1, 0);
    expect(after.piece.position).toBe(hell + 1);
  });
});

describe("cellGridSpot", () => {
  it("20칸이 7×5 판의 가장자리를 겹치지 않고 한 바퀴 돈다", () => {
    const spots = BOARD_CELLS.map((_, i) => cellGridSpot(i));
    expect(new Set(spots.map((s) => `${s.row},${s.col}`)).size).toBe(20);
    expect(spots[0]).toEqual({ row: 4, col: 0 });
    expect(spots[4]).toEqual({ row: 0, col: 0 });
    expect(spots[10]).toEqual({ row: 0, col: 6 });
    expect(spots[14]).toEqual({ row: 4, col: 6 });
    for (const s of spots)
      expect(s.row === 0 || s.row === 4 || s.col === 0 || s.col === 6).toBe(true);
  });
});
