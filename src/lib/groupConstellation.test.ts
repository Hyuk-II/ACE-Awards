import { describe, expect, it } from "vitest";
import { groupConstellation, hubIndex } from "./groupConstellation";

const people = (n: number, leaderAt = -1) =>
  Array.from({ length: n }, (_, i) => ({ id: i + 1, isLeader: i === leaderAt }));

describe("groupConstellation", () => {
  it("국장은 선이 가장 많이 모이는 별 자리에 놓인다", () => {
    for (const n of [3, 5, 9, 11]) {
      for (const at of [0, n - 1]) {
        const g = groupConstellation({ id: 4, members: people(n, at) }, false);
        expect(g.members[g.hub].isLeader).toBe(true);
        const degree = (i: number) => g.shape.edges.filter((e) => e.includes(i)).length;
        const max = Math.max(...g.shape.stars.map((_, i) => degree(i)));
        expect(degree(g.hub)).toBe(max);
      }
    }
  });
  it("사람을 빠뜨리거나 겹치지 않고, 국장이 없으면 순서를 그대로 둔다", () => {
    const g = groupConstellation({ id: 2, members: people(9, 6) }, false);
    expect(new Set(g.members.map((m) => m.id)).size).toBe(9);
    const none = groupConstellation({ id: 2, members: people(9) }, false);
    expect(none.members.map((m) => m.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(hubIndex(none.shape)).toBe(none.hub);
  });
});
