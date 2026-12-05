// 컴퓨터 화면(넓은 화면)에서 국 별 자리: 국방부 초록 별(???)을 가운데 두고 국 별을 원 위에 같은 간격으로 놓는다.
// 첫 국은 맨 위(12시), 시계 방향으로 이어진다. 주석은 원 바깥쪽을 향한다(오른쪽 반은 오른쪽, 왼쪽 반은 왼쪽).
// 폰·태블릿은 skyAnchorScatter.ts(무작위 배치)를 쓴다 (DECISIONS.md 2026-12-05).

import { ANCHOR_LABEL_W, type AnchorSpot } from "./skyAnchorScatter";

/** 이 폭 이상이면 원 배치 (Tailwind lg) */
export const RING_LAYOUT_MIN_W = 1024;
/** 모든 별을 같은 깊이에 둔다: 깊이가 다르면 원근 때문에 원이 찌그러져 보인다 */
const RING_DEPTH = 8;

/**
 * withLabel[i]가 false인 별 하나(국방부)를 가운데에, 나머지를 원 위에 놓는다.
 * 영역은 가로 left~left+width, 세로 top~bottom. 가로 반지름은 세로의 1.3배까지 늘린다(넓은 화면에서 납작하지 않게).
 */
export function ringSkyAnchors(
  withLabel: boolean[],
  area: { left?: number; width: number; top: number; bottom: number },
): AnchorSpot[] {
  const { left = 0, width, top, bottom } = area;
  const cx = left + width / 2;
  const cy = (top + bottom) / 2;
  const ry = Math.max((bottom - top) / 2 - 30, 60);
  const rx = Math.max(Math.min(width / 2 - ANCHOR_LABEL_W - 10, ry * 1.3), 60);
  const ringCount = withLabel.filter(Boolean).length;
  let k = 0;
  return withLabel.map((label) => {
    if (!label) return { x: cx, y: cy, depth: RING_DEPTH, side: "right" };
    const angle = -Math.PI / 2 + (k++ / ringCount) * Math.PI * 2;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    return { x, y, depth: RING_DEPTH, side: x >= cx - 1 ? "right" : "left" };
  });
}
