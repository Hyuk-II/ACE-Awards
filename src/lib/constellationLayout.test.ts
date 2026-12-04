import { describe, expect, it } from "vitest";
import {
  beltShape,
  COMPACT_TAG_BELOW_PX,
  constellationShape,
  fitConstellation,
  STAR_JY,
  STAR_SX,
  STAR_SY,
} from "./constellationLayout";

describe("constellationShape", () => {
  it.each([1, 2, 3, 4, 7, 11])(
    "%i명: 별 수만큼, 선은 모두 이어지고, 별끼리 가로나 세로로 떨어져 있다",
    (n) => {
      const { stars, edges } = constellationShape(n, 7);
      expect(stars).toHaveLength(n);
      expect(edges.length).toBeGreaterThanOrEqual(n - 1);
      for (let i = 0; i < n; i++)
        for (let j = i + 1; j < n; j++) {
          const dx = Math.abs(stars[i].x - stars[j].x);
          const dy = Math.abs(stars[i].y - stars[j].y);
          // 같은 줄이면 가로 간격이 STAR_SX 이상, 다른 줄이면 세로 간격이 흔들림을 빼고도 남는다
          expect(dx >= STAR_SX - 1e-9 || dy >= STAR_SY - 2 * STAR_JY - 1e-9).toBe(true);
        }
    },
  );

  it("같은 씨앗이면 같은 모양", () => {
    expect(constellationShape(9, 3)).toEqual(constellationShape(9, 3));
  });
});

describe("fitConstellation", () => {
  it.each([
    [320, 480],
    [350, 467],
    [704, 528],
    [960, 540],
  ])("캔버스 %ipx×%ipx에서 11명 별자리: 이름표가 안 겹치고 캔버스 안에 들어간다", (w, h) => {
    const tagW = w < COMPACT_TAG_BELOW_PX ? 72 : 88;
    // 별 + 아래 이름: 별 위 16px ~ 별 아래 32px (StarSpace의 NAME_BLOCK_H 64로 맞춤)
    const tagH = 64;
    const { spots } = fitConstellation(constellationShape(11, 1), w, h, { tagW, tagH });
    for (const p of spots) {
      expect(p.x - tagW / 2).toBeGreaterThanOrEqual(0);
      expect(p.x + tagW / 2).toBeLessThanOrEqual(w);
      expect(p.y - tagH / 2).toBeGreaterThanOrEqual(56);
      expect(p.y + tagH / 2).toBeLessThanOrEqual(h);
    }
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++) {
        const dx = Math.abs(spots[i].x - spots[j].x);
        const dy = Math.abs(spots[i].y - spots[j].y);
        // 다른 줄이면 위 별의 이름(아래 32px)과 아래 별(위 16px)이 겹치지 않는다
        expect(dx >= tagW || dy >= 48 + 2).toBe(true);
      }
  });

  it("군바리 띠 3명도 캔버스 가운데 안", () => {
    const { spots } = fitConstellation(beltShape(3), 350, 467);
    expect(spots).toHaveLength(3);
    for (const p of spots) expect(p.x > 0 && p.x < 350 && p.y > 56 && p.y < 467).toBe(true);
  });
});
