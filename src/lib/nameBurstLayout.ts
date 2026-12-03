// 선물상자·별을 누르면 튀어나오는 이름표를 놓을 자리 (트리 화면 안 px 좌표, 이름표 가운데 기준).
// 선물상자 이름표 아래(top)부터 아래로 줄을 쌓는다. 이름표 폭대로 줄에 채우고 줄마다 가운데 정렬.

export type BurstLayoutInput = {
  /** 이름표마다 폭 (px) */
  widths: number[];
  /** 줄 가운데 x와 첫 줄 위쪽 y */
  centerX: number;
  top: number;
  /** 쓸 수 있는 가로 폭 */
  width: number;
  /** 이름표 높이 (터치 영역 40px 이상) */
  tagH?: number;
  gap?: number;
};

/** 이름 글자 수로 이름표 폭을 어림한다 (한글 14px, 좌우 여백 24px, ✓ 14px) */
export function estimateTagWidth(name: string, withCheck: boolean) {
  return Math.max(56, 24 + [...name].length * 14 + (withCheck ? 14 : 0));
}

export function layoutNameBurst({
  widths,
  centerX,
  top,
  width,
  tagH = 40,
  gap = 6,
}: BurstLayoutInput): { spots: { x: number; y: number }[]; bottom: number } {
  const margin = 4;
  const maxRowW = width - margin * 2;
  const rows: number[][] = [];
  let row: number[] = [];
  let rowW = 0;
  widths.forEach((w, i) => {
    if (row.length && rowW + gap + w > maxRowW) {
      rows.push(row);
      row = [];
    }
    rowW = row.length ? rowW + gap + w : w;
    row.push(i);
  });
  if (row.length) rows.push(row);

  const spots: { x: number; y: number }[] = new Array(widths.length);
  rows.forEach((idx, r) => {
    const total = idx.reduce((s, i) => s + widths[i], 0) + gap * (idx.length - 1);
    let x = Math.min(Math.max(centerX - total / 2, margin), width - margin - total);
    const y = top + tagH / 2 + r * (tagH + gap);
    for (const i of idx) {
      spots[i] = { x: x + widths[i] / 2, y };
      x += widths[i] + gap;
    }
  });
  return { spots, bottom: top + rows.length * tagH + Math.max(0, rows.length - 1) * gap };
}
