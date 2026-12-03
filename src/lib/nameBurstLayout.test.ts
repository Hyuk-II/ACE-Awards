import { describe, expect, it } from "vitest";
import { estimateTagWidth, layoutNameBurst } from "./nameBurstLayout";

type Box = { x: number; y: number; w: number };
const overlaps = (bs: Box[], h: number) =>
  bs.some((a, i) =>
    bs.some((b, j) => i < j && Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < h),
  );

describe("layoutNameBurst", () => {
  it("320px 폭에서 11명: 가로로 화면 안, 서로 안 겹침, top 아래로 쌓임", () => {
    const names = [
      "김경표",
      "손윤기",
      "김해인",
      "이서영",
      "강진하",
      "김다미",
      "심민서",
      "임지안",
      "정현조",
      "김민성",
      "오은영",
    ];
    const widths = names.map((n, i) => estimateTagWidth(n, i % 3 === 0));
    const { spots, bottom } = layoutNameBurst({ widths, centerX: 140, top: 320, width: 280 });
    const boxes = spots.map((p, i) => ({ ...p, w: widths[i] }));
    for (const b of boxes) {
      expect(b.x - b.w / 2).toBeGreaterThanOrEqual(4);
      expect(b.x + b.w / 2).toBeLessThanOrEqual(276);
      expect(b.y - 20).toBeGreaterThanOrEqual(320);
      expect(b.y + 20).toBeLessThanOrEqual(bottom);
    }
    expect(overlaps(boxes, 40)).toBe(false);
  });
});
