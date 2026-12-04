import { describe, expect, it } from "vitest";
import { isEasterEggKind } from "./starSpaceEasterEggs";

describe("isEasterEggKind", () => {
  it("정해진 두 종류만 기록한다", () => {
    expect(isEasterEggKind("plane_drop")).toBe(true);
    expect(isEasterEggKind("ace_logo")).toBe(true);
    expect(isEasterEggKind("star_fireworks")).toBe(false);
    expect(isEasterEggKind("toString")).toBe(false);
    expect(isEasterEggKind(3)).toBe(false);
  });
});
