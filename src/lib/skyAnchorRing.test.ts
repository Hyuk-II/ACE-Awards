import { describe, expect, it } from "vitest";
import { ringSkyAnchors } from "./skyAnchorRing";
import { ANCHOR_LABEL_H, ANCHOR_LABEL_W } from "./skyAnchorScatter";

const labels = [true, true, true, true, true, false];

describe("ringSkyAnchors", () => {
  it.each([
    [1024, 420],
    [1320, 600],
    [1440, 900],
    [1920, 1080],
  ])(
    "%ipx×%ipx: 국방부는 가운데, 국 5개는 같은 거리 비율의 원 위, 주석이 영역 안에서 안 겹친다",
    (w, h) => {
      const width = Math.min(w, Math.max(600, h * 2), 1000);
      const left = (w - width) / 2;
      const area = { left, width, top: 120, bottom: h - 40 };
      const spots = ringSkyAnchors(labels, area);
      const center = spots[5];
      expect(center.x).toBeCloseTo(left + width / 2);
      expect(center.y).toBeCloseTo((area.top + area.bottom) / 2);

      const boxes = spots
        .slice(0, 5)
        .map((s) =>
          s.side === "right"
            ? { l: s.x - 22, r: s.x - 22 + ANCHOR_LABEL_W, t: s.y - 22, b: s.y + 22 }
            : { l: s.x + 22 - ANCHOR_LABEL_W, r: s.x + 22, t: s.y - 22, b: s.y + 22 },
        );
      for (const b of boxes) {
        expect(b.l).toBeGreaterThanOrEqual(left);
        expect(b.r).toBeLessThanOrEqual(left + width);
        expect(b.t).toBeGreaterThanOrEqual(area.top);
        expect(b.b).toBeLessThanOrEqual(area.bottom);
        expect(b.b - b.t).toBe(ANCHOR_LABEL_H);
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, b] = [boxes[i], boxes[j]];
          expect(a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b).toBe(false);
        }
      // 가운데 별과 국 별 사이도 띄운다 (국방부 아래 "???" 글씨 50px)
      for (const s of spots.slice(0, 5))
        expect(Math.hypot(s.x - center.x, s.y - center.y)).toBeGreaterThan(80);
    },
  );

  it("첫 국은 맨 위", () => {
    const spots = ringSkyAnchors(labels, { width: 1000, top: 100, bottom: 800 });
    expect(Math.min(...spots.map((s) => s.y))).toBe(spots[0].y);
  });
});
