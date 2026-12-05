// 메인 별 공간에서 국 별(과 국방부 초록 별)을 헤더 아래 영역에 무작위로 흩어 놓는다.
// 별끼리 너무 붙지 않고, 국 주석(별 옆 가는 선 + "기획")이 서로·다른 별과 겹치지 않게 다시 뽑는다.
// 같은 화면 크기와 씨앗이면 늘 같은 자리.

import { seededRandom } from "./seededRandom";

export type AnchorSpot = {
  /** 화면 px (왼쪽 위 기준) */
  x: number;
  y: number;
  /** 카메라에서의 깊이 (월드 단위) */
  depth: number;
  /** 주석을 별의 오른쪽에 둘지 왼쪽에 둘지 */
  side: "right" | "left";
};

/** 국 주석이 차지하는 칸: 별 위 누르는 자리 44px + 선 + 글씨 */
export const ANCHOR_LABEL_W = 124;
export const ANCHOR_LABEL_H = 44;
const STAR_BOX = 44;
/** 주석 없는 별(국방부) 아래 "???" 글씨까지 */
const BELT_BELOW = 50;

type Rect = { l: number; r: number; t: number; b: number };
const hit = (a: Rect, b: Rect) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

/**
 * withLabel[i]가 true면 옆에 주석이 붙는 국 별, false면 아래에 "???"만 붙는 별(국방부).
 * 영역은 가로 left~left+width, 세로 top~bottom.
 * near가 있으면 별 near.a를 별 near.b의 옆(가로로 최소 거리 ~ 최소 거리 × 1.6, 세로 ±50px)에 둔다.
 */
export function scatterSkyAnchors(
  withLabel: boolean[],
  area: { left?: number; width: number; top: number; bottom: number },
  seed = 2027,
  near?: { a: number; b: number },
): AnchorSpot[] {
  const { left = 0, width, top, bottom } = area;
  const height = Math.max(bottom - top, 1);
  let minDist = Math.min(Math.max(Math.min(width, height) * 0.26, 80), 220);
  // 옆에 둘 별은 기준 별 바로 다음에 놓는다
  const order = withLabel.map((_, i) => i);
  if (near && near.a !== near.b && near.a in withLabel && near.b in withLabel) {
    order.splice(order.indexOf(near.a), 1);
    order.splice(order.indexOf(near.b) + 1, 0, near.a);
  }
  for (let attempt = 0; attempt < 12; attempt++) {
    const rnd = seededRandom(seed + attempt * 101);
    const spots: (AnchorSpot | undefined)[] = [];
    const placedSpots: AnchorSpot[] = [];
    const rects: Rect[] = [];
    let ok = true;
    for (const i of order) {
      const label = withLabel[i];
      const anchor = near && i === near.a ? spots[near.b] : undefined;
      let placed = false;
      for (let tries = 0; tries < 300 && !placed; tries++) {
        let x: number;
        let y: number;
        if (anchor) {
          const dx = minDist + rnd() * minDist * 0.6;
          x = anchor.x + (rnd() < 0.5 ? -dx : dx);
          y = anchor.y + (rnd() * 2 - 1) * 50;
          if (y < top + 26 || y > bottom - 26) continue;
        } else {
          x = left + 30 + rnd() * (width - 60);
          y = top + 26 + rnd() * (height - 52);
        }
        const side: AnchorSpot["side"] = x < left + width / 2 ? "right" : "left";
        const box: Rect = label
          ? side === "right"
            ? { l: x - 22, r: x - 22 + ANCHOR_LABEL_W, t: y - 22, b: y + 22 }
            : { l: x + 22 - ANCHOR_LABEL_W, r: x + 22, t: y - 22, b: y + 22 }
          : { l: x - STAR_BOX / 2, r: x + STAR_BOX / 2, t: y - 28, b: y + BELT_BELOW };
        if (box.l < left + 2 || box.r > left + width - 2 || box.b > bottom) continue;
        if (placedSpots.some((s) => Math.hypot(s.x - x, s.y - y) < minDist)) continue;
        if (rects.some((r) => hit(r, { l: box.l - 6, r: box.r + 6, t: box.t - 6, b: box.b + 6 })))
          continue;
        const spot = { x, y, depth: 6.5 + rnd() * 3.5, side };
        spots[i] = spot;
        placedSpots.push(spot);
        rects.push(box);
        placed = true;
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (ok) return spots as AnchorSpot[];
    minDist *= 0.88;
  }
  // 아주 좁은 화면: 세로로 고르게
  return withLabel.map((_, i) => ({
    x: left + width * (i % 2 ? 0.66 : 0.34),
    y: top + ((i + 0.5) / withLabel.length) * height,
    depth: 8,
    side: i % 2 ? "left" : "right",
  }));
}
