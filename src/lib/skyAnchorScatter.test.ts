import { describe, expect, it } from "vitest";
import { ANCHOR_LABEL_W, scatterSkyAnchors } from "./skyAnchorScatter";

const labels = [true, true, true, true, true, false];

describe("scatterSkyAnchors", () => {
  for (const [w, h, top] of [
    [320, 640, 110],
    [390, 844, 110],
    [768, 1024, 110],
    [1440, 900, 110],
  ]) {
    it(`${w}x${h}: 영역 안, 주석이 화면 밖으로 나가거나 서로 겹치지 않는다`, () => {
      const s = scatterSkyAnchors(labels, { width: w, top, bottom: h - 20 });
      expect(s).toHaveLength(6);
      const boxes = s.map((p, i) =>
        labels[i]
          ? p.side === "right"
            ? [p.x - 22, p.x - 22 + ANCHOR_LABEL_W, p.y - 22, p.y + 22]
            : [p.x + 22 - ANCHOR_LABEL_W, p.x + 22, p.y - 22, p.y + 22]
          : [p.x - 22, p.x + 22, p.y - 28, p.y + 28],
      );
      for (const [l, r, t, b] of boxes) {
        expect(l).toBeGreaterThanOrEqual(0);
        expect(r).toBeLessThanOrEqual(w);
        expect(t).toBeGreaterThanOrEqual(top);
        expect(b).toBeLessThanOrEqual(h);
      }
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++) {
          const [a, c] = [boxes[i], boxes[j]];
          expect(a[0] < c[1] && c[0] < a[1] && a[2] < c[3] && c[2] < a[3]).toBe(false);
        }
    });
  }
  it("같은 크기면 같은 자리", () => {
    const area = { width: 390, top: 110, bottom: 824 };
    expect(scatterSkyAnchors(labels, area)).toEqual(scatterSkyAnchors(labels, area));
  });
});

describe("scatterSkyAnchors 가운데 영역", () => {
  it("left를 주면 별과 주석이 left~left+width 안에만 놓인다", () => {
    const spots = scatterSkyAnchors([true, true, true, true, true, false], {
      left: 300,
      width: 1000,
      top: 80,
      bottom: 880,
    });
    for (const s of spots) {
      expect(s.x).toBeGreaterThanOrEqual(300);
      expect(s.x).toBeLessThanOrEqual(1300);
    }
  });
});

describe("scatterSkyAnchors near", () => {
  it.each([
    [320, 640],
    [390, 844],
    [768, 1024],
    [1100, 720],
    [522, 260],
  ])("%ipx×%ipx: 별 0이 국방부(5) 옆에 놓인다", (w, h) => {
    const spots = scatterSkyAnchors(labels, { width: w, top: 60, bottom: h - 16 }, 2027, {
      a: 0,
      b: 5,
    });
    expect(spots).toHaveLength(6);
    const dx = Math.abs(spots[0].x - spots[5].x);
    const dy = Math.abs(spots[0].y - spots[5].y);
    expect(dy).toBeLessThanOrEqual(50);
    expect(dx).toBeLessThanOrEqual(220 * 1.6);
  });
});
