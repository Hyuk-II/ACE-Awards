import { describe, expect, it } from "vitest";
import { buildStarSpace, SPACE_DEPTH, SPACE_HALF_HEIGHT } from "./starSpaceParticles";

describe("buildStarSpace", () => {
  it("모든 별이 카메라 앞 상자 안에 있고, 같은 씨앗이면 같은 배치", () => {
    const s = buildStarSpace({ count: 3000, aspect: 0.46 });
    const halfW = SPACE_HALF_HEIGHT * 0.5;
    for (let i = 0; i < s.count; i++) {
      const [x, y, z] = s.positions.subarray(i * 3, i * 3 + 3);
      expect(Math.abs(x)).toBeLessThanOrEqual(halfW);
      expect(Math.abs(y)).toBeLessThanOrEqual(SPACE_HALF_HEIGHT);
      expect(z).toBeLessThanOrEqual(0);
      expect(z).toBeGreaterThanOrEqual(-SPACE_DEPTH);
    }
    expect(buildStarSpace({ count: 3000, aspect: 0.46 }).positions).toEqual(s.positions);
  });
  it("십자 빛 별은 1% 남짓만", () => {
    const s = buildStarSpace({ count: 10000, aspect: 1.6 });
    const flares = s.flares.filter((f) => f > 0).length;
    expect(flares).toBeGreaterThan(60);
    expect(flares).toBeLessThan(200);
  });
});
