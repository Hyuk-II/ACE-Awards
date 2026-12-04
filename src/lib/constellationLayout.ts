// 국 대표 별을 눌렀을 때 모이는 별자리 배치 (three.js 없이 숫자만).
// 사람 하나가 별 하나. 군바리는 별이 나란한 띠.
// 별 자리에 이름표가 놓이므로 이름표가 겹치지 않게
// 같은 줄 별은 가로 간격을 고정(STAR_SX)하고, 줄 전체를 옆으로 밀거나 별마다 세로로만 흔든다.
// 선은 가까운 별끼리 잇는다(최소 신장 트리 + 가장 짧은 고리 하나).

import { seededRandom } from "./seededRandom";

export type Pt = { x: number; y: number };
export type Box = { minX: number; maxX: number; minY: number; maxY: number };
export type ConstellationShape = { stars: Pt[]; edges: [number, number][] };

/** 같은 줄 별 사이 가로 간격, 줄 사이 세로 간격, 세로 흔들림 (별자리 단위) */
export const STAR_SX = 1.2;
export const STAR_SY = 1.15;
export const STAR_JY = 0.22;

export function boxOf(stars: Pt[]): Box {
  return {
    minX: Math.min(...stars.map((p) => p.x)),
    maxX: Math.max(...stars.map((p) => p.x)),
    minY: Math.min(...stars.map((p) => p.y)),
    maxY: Math.max(...stars.map((p) => p.y)),
  };
}

/** n명 별자리: 3칸(4명 이하는 2칸) 줄을 쌓고, 줄마다 옆으로 조금 밀고 별마다 세로로 흔든다 */
export function constellationShape(n: number, seed: number): ConstellationShape {
  const rnd = seededRandom(seed);
  const cols = n <= 2 ? Math.max(n, 1) : n <= 4 ? 2 : 3;
  const rows = Math.ceil(n / cols);
  const stars: Pt[] = [];
  for (let r = 0; r < rows; r++) {
    const inRow = Math.min(cols, n - r * cols);
    const shift = (rnd() * 2 - 1) * 0.15 * STAR_SX;
    for (let c = 0; c < inRow; c++) {
      const x = (c - (inRow - 1) / 2) * STAR_SX + shift;
      const y = -(r - (rows - 1) / 2) * STAR_SY + (rnd() * 2 - 1) * STAR_JY;
      stars.push({ x, y });
    }
  }
  return { stars, edges: constellationEdges(stars) };
}

/** 가까운 별끼리 잇는 선: 최소 신장 트리에 가장 짧은 남은 선 하나를 더해 고리를 만든다 (6개 이상) */
function constellationEdges(stars: Pt[]): [number, number][] {
  const n = stars.length;
  const d = (i: number, j: number) => Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y);
  const edges: [number, number][] = [];
  const inTree = new Set([0]);
  while (inTree.size < n) {
    let best: [number, number] | null = null;
    for (const i of inTree)
      for (let j = 0; j < n; j++)
        if (!inTree.has(j) && (!best || d(i, j) < d(best[0], best[1]))) best = [i, j];
    edges.push(best!);
    inTree.add(best![1]);
  }
  if (n >= 6) {
    const has = (i: number, j: number) =>
      edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
    let extra: [number, number] | null = null;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (!has(i, j) && (!extra || d(i, j) < d(extra[0], extra[1]))) extra = [i, j];
    if (extra) edges.push(extra);
  }
  return edges;
}

/** 군바리 띠: 별이 비스듬히 한 줄 */
export function beltShape(n: number): ConstellationShape {
  const stars = Array.from({ length: n }, (_, i) => ({
    x: (i - (n - 1) / 2) * STAR_SX,
    y: (i - (n - 1) / 2) * 0.14,
  }));
  const edges: [number, number][] = [];
  for (let i = 0; i + 1 < n; i++) edges.push([i, i + 1]);
  return { stars, edges };
}

/** 캔버스가 이보다 좁으면 이름표를 작게 (글자 13px, 여백 줄임) */
export const COMPACT_TAG_BELOW_PX = 340;

/**
 * 별자리를 캔버스에 맞춰 놓은 별 자리 (px, 캔버스 왼쪽 위 기준, y는 아래로).
 * 이름표(가로 tagW, 세로 tagH px)가 별 자리에 놓이므로 별 사이가 이름표보다 넓게 키우되
 * 화면 밖으로 나가지 않게 한다. topPx는 위쪽에 남길 자리(국 이름 버튼).
 */
export function fitConstellation(
  shape: ConstellationShape,
  canvasW: number,
  canvasH: number,
  { tagW = 88, tagH = 40, topPx = 56, maxPxPerUnit = 150 } = {},
): { spots: Pt[]; pxPerUnit: number } {
  const b = boxOf(shape.stars);
  const bw = Math.max(b.maxX - b.minX, 0.001);
  const bh = Math.max(b.maxY - b.minY, 0.001);
  const pad = 8;
  const pxPerUnit = Math.min(
    (canvasW - tagW - pad * 2) / bw,
    (canvasH - tagH - topPx - pad * 2) / bh,
    maxPxPerUnit,
  );
  const cx = canvasW / 2;
  const cy = topPx + (canvasH - topPx) / 2;
  const mx = (b.minX + b.maxX) / 2;
  const my = (b.minY + b.maxY) / 2;
  return {
    spots: shape.stars.map((p) => ({
      x: cx + (p.x - mx) * pxPerUnit,
      y: cy - (p.y - my) * pxPerUnit,
    })),
    pxPerUnit,
  };
}
