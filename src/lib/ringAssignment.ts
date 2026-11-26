// 한 그룹 안에서 원형 배정을 만든다.
// 구성원을 무작위로 섞어 원형으로 세우고, 각자 뒤에 있는 k명을 담당한다.
// 그래서 모든 사람이 정확히 k명을 쓰고 k개를 받는다.

export type AssignmentPair = { writerId: number; targetId: number };

/** 그룹 인원이 k명 이하이면 k를 (인원 - 1)로 줄인다. */
export function effectiveK(groupSize: number, k: number): number {
  return Math.max(0, Math.min(k, groupSize - 1));
}

/** Fisher-Yates 셔플. random은 [0, 1) 값을 돌려주는 함수. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function assignRing(
  memberIds: readonly number[],
  k: number,
  random: () => number = Math.random,
): AssignmentPair[] {
  const ring = shuffle(memberIds, random);
  const n = ring.length;
  const step = effectiveK(n, k);
  const pairs: AssignmentPair[] = [];
  for (let i = 0; i < n; i++) {
    for (let offset = 1; offset <= step; offset++) {
      pairs.push({ writerId: ring[i], targetId: ring[(i + offset) % n] });
    }
  }
  return pairs;
}
