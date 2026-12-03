import { describe, expect, it } from "vitest";
import {
  dailyEggStorageKey,
  isDawnInSeoul,
  isEasterEggKind,
  isLastDayInSeoul,
  isRequiredAllWritten,
  isTourComplete,
  nextAceProgress,
  treeFillForWrittenCount,
} from "./treeEasterEggs";
import { buildSpiralTree, coneRadius, TREE_BOTTOM, TREE_TOP } from "./spiralTreeParticles";

describe("treeFillForWrittenCount", () => {
  it("안 쓰면 가장 희미하고, 많이 쓸수록 밝아지다 8개부터 꽉 찬다", () => {
    expect(treeFillForWrittenCount(0)).toBeCloseTo(0.35);
    expect(treeFillForWrittenCount(3)).toBeGreaterThan(treeFillForWrittenCount(2));
    expect(treeFillForWrittenCount(8)).toBe(1);
    expect(treeFillForWrittenCount(30)).toBe(1);
  });
});

describe("isRequiredAllWritten", () => {
  it("배정이 없으면 축하하지 않는다", () => {
    expect(isRequiredAllWritten([])).toBe(false);
  });
  it("하나라도 안 썼으면 false, 모두 썼으면 true", () => {
    expect(isRequiredAllWritten([{ written: true }, { written: false }])).toBe(false);
    expect(isRequiredAllWritten([{ written: true }, { written: true }, { written: true }])).toBe(
      true,
    );
  });
});

describe("isEasterEggKind", () => {
  it("정해진 종류만 기록한다", () => {
    expect(isEasterEggKind("star_fireworks")).toBe(true);
    expect(isEasterEggKind("toString")).toBe(false);
    expect(isEasterEggKind("xmas")).toBe(false);
    expect(isEasterEggKind(3)).toBe(false);
  });
});

describe("isTourComplete", () => {
  it("모든 국을 한 번씩 열어야 완료", () => {
    expect(isTourComplete([1, 2, 3], [1, 2, 3, 4, 5])).toBe(false);
    expect(isTourComplete([5, 1, 2, 3, 4, 1], [1, 2, 3, 4, 5])).toBe(true);
    expect(isTourComplete([], [])).toBe(false);
  });
});

describe("한국 시각 판정", () => {
  // 2026-12-17T15:30Z = 한국 12/18 00:30
  it("새벽은 한국 0~4시", () => {
    expect(isDawnInSeoul(new Date("2026-12-17T15:30:00Z"))).toBe(true);
    expect(isDawnInSeoul(new Date("2026-12-17T19:59:00Z"))).toBe(true); // 04:59
    expect(isDawnInSeoul(new Date("2026-12-17T20:00:00Z"))).toBe(false); // 05:00
    expect(isDawnInSeoul(new Date("2026-12-17T14:59:00Z"))).toBe(false); // 23:59
  });
  it("마지막 날은 한국 12/18 하루", () => {
    expect(isLastDayInSeoul(new Date("2026-12-17T14:59:00Z"))).toBe(false); // 12/17 23:59
    expect(isLastDayInSeoul(new Date("2026-12-17T15:00:00Z"))).toBe(true); // 12/18 00:00
    expect(isLastDayInSeoul(new Date("2026-12-18T14:59:00Z"))).toBe(true); // 12/18 23:59
    expect(isLastDayInSeoul(new Date("2026-12-18T15:00:00Z"))).toBe(false); // 12/19 00:00
  });
  it("하루 한 번 기록 키는 한국 날짜로 바뀐다", () => {
    const a = dailyEggStorageKey("dawn_visit", 7, new Date("2026-12-17T14:59:00Z"));
    const b = dailyEggStorageKey("dawn_visit", 7, new Date("2026-12-17T15:00:00Z"));
    expect(a).not.toBe(b);
  });
});

describe("nextAceProgress", () => {
  it("A, C, E를 차례로 누르면 3", () => {
    let p = 0;
    for (const k of ["A", "c", "E"]) p = nextAceProgress(p, k);
    expect(p).toBe(3);
  });
  it("틀리면 처음부터, A를 누르면 1부터", () => {
    expect(nextAceProgress(2, "x")).toBe(0);
    expect(nextAceProgress(1, "a")).toBe(1);
  });
});

describe("buildSpiralTree", () => {
  it("모든 점이 원뿔 안팎 가까이에 있고, 같은 씨앗이면 같은 모양", () => {
    const a = buildSpiralTree();
    for (let i = 0; i < a.count; i++) {
      const x = a.positions[i * 3];
      const y = a.positions[i * 3 + 1];
      const z = a.positions[i * 3 + 2];
      expect(y).toBeGreaterThan(TREE_BOTTOM - 0.3);
      expect(y).toBeLessThan(TREE_TOP + 0.3);
      expect(Math.hypot(x, z)).toBeLessThan(coneRadius(Math.max(y, TREE_BOTTOM)) + 0.6);
    }
    expect(buildSpiralTree().positions).toEqual(a.positions);
  });
});
