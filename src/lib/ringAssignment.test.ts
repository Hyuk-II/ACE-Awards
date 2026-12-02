import { describe, expect, it } from "vitest";
import { assignRing, effectiveK, shuffle } from "./ringAssignment";

function countBy(values: number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return counts;
}

function checkBalanced(ids: number[], k: number) {
  const pairs = assignRing(ids, k);
  const kk = effectiveK(ids.length, k);
  const written = countBy(pairs.map((p) => p.writerId));
  const received = countBy(pairs.map((p) => p.targetId));

  expect(pairs).toHaveLength(ids.length * kk);
  for (const id of ids) {
    expect(written.get(id) ?? 0).toBe(kk);
    expect(received.get(id) ?? 0).toBe(kk);
  }
  for (const p of pairs) {
    expect(p.writerId).not.toBe(p.targetId);
    expect(ids).toContain(p.targetId);
  }
  // 같은 쌍이 두 번 나오지 않는다
  const keys = new Set(pairs.map((p) => `${p.writerId}-${p.targetId}`));
  expect(keys.size).toBe(pairs.length);
}

describe("effectiveK", () => {
  it("인원이 k보다 많으면 k를 그대로 쓴다", () => {
    expect(effectiveK(9, 3)).toBe(3);
  });
  it("인원이 k명 이하이면 인원-1로 줄인다", () => {
    expect(effectiveK(3, 3)).toBe(2);
    expect(effectiveK(2, 3)).toBe(1);
    expect(effectiveK(1, 2)).toBe(0);
    expect(effectiveK(0, 2)).toBe(0);
  });
  it("k가 0이면 배정하지 않는다 (그룹 안에서 서로 쓰지 않음)", () => {
    expect(effectiveK(3, 0)).toBe(0);
  });
});

describe("assignRing", () => {
  it("문서 예시: k=2, A→B→C→D→E 순서면 A는 B·C, E는 A·B를 쓴다", () => {
    const identity = () => 0.999999; // 셔플이 순서를 바꾸지 않는 random
    const ring = shuffle([1, 2, 3, 4, 5], identity);
    expect(ring).toEqual([1, 2, 3, 4, 5]);
    const pairs = assignRing([1, 2, 3, 4, 5], 2, identity);
    const targetsOf = (w: number) => pairs.filter((p) => p.writerId === w).map((p) => p.targetId);
    expect(targetsOf(1)).toEqual([2, 3]);
    expect(targetsOf(5)).toEqual([1, 2]);
  });

  it.each([
    [10, 2],
    [10, 3],
    [7, 3],
    [4, 3],
    [3, 3],
    [2, 2],
    [46, 3],
  ])("%i명, k=%i: 모두 같은 수를 쓰고 같은 수를 받는다", (n, k) => {
    const ids = Array.from({ length: n }, (_, i) => i + 100);
    for (let trial = 0; trial < 20; trial++) checkBalanced(ids, k);
  });

  it("1명이면 배정이 없다", () => {
    expect(assignRing([1], 2)).toEqual([]);
  });

  it("셔플은 원소를 잃거나 늘리지 않는다", () => {
    const ids = [5, 6, 7, 8, 9];
    expect(shuffle(ids).sort()).toEqual(ids);
  });
});
