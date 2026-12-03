import { describe, expect, it } from "vitest";
import { nameWithoutGroupSuffix } from "./memberDisplayName";

describe("nameWithoutGroupSuffix", () => {
  it("끝의 괄호 부분만 뗀다", () => {
    expect(nameWithoutGroupSuffix("김민성(기획)")).toBe("김민성");
    expect(nameWithoutGroupSuffix("김민성 (복지)")).toBe("김민성");
    expect(nameWithoutGroupSuffix("이서영")).toBe("이서영");
  });
});
