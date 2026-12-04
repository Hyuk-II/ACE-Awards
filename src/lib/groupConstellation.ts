// 국 하나의 별자리 모양과 사람 순서. 국장은 별자리에서 선이 가장 많이 모이는 별(허브)에 놓인다.
// 별자리 모양은 사람 수와 국 id만으로 정해지므로, 이름표(RosterSky)와 별(StarSpace)이 같은 순서를 쓴다.

import { beltShape, constellationShape, type ConstellationShape } from "./constellationLayout";

/** 선이 가장 많이 모이는 별. 같으면 별자리 가운데에 가까운 별 */
export function hubIndex(shape: ConstellationShape) {
  const n = shape.stars.length;
  const degree = new Array<number>(n).fill(0);
  for (const [a, b] of shape.edges) {
    degree[a]++;
    degree[b]++;
  }
  const cx = shape.stars.reduce((s, p) => s + p.x, 0) / Math.max(n, 1);
  const cy = shape.stars.reduce((s, p) => s + p.y, 0) / Math.max(n, 1);
  let best = 0;
  for (let i = 1; i < n; i++) {
    const dBest = Math.hypot(shape.stars[best].x - cx, shape.stars[best].y - cy);
    const dI = Math.hypot(shape.stars[i].x - cx, shape.stars[i].y - cy);
    if (degree[i] > degree[best] || (degree[i] === degree[best] && dI < dBest)) best = i;
  }
  return best;
}

/** 별자리 모양, 국장을 허브 자리에 둔 사람 순서, 허브 번호 */
export function groupConstellation<M extends { isLeader: boolean }>(
  group: { id: number; members: M[] },
  isBelt: boolean,
) {
  const n = group.members.length;
  const shape = isBelt ? beltShape(n) : constellationShape(n, group.id * 7919);
  const hub = hubIndex(shape);
  const members = [...group.members];
  const leader = members.findIndex((m) => m.isLeader);
  if (leader >= 0 && leader !== hub)
    [members[leader], members[hub]] = [members[hub], members[leader]];
  return { shape, members, hub };
}
