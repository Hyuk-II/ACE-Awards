import { describe, expect, it } from "vitest";
import { skyGroupLabel } from "./skyGroupLabel";

describe("skyGroupLabel", () => {
  it("국 이름 끝의 '국'을 뗀다", () => {
    expect(skyGroupLabel("기획국", false)).toBe("기획");
    expect(skyGroupLabel("홍보국", false)).toBe("홍보");
    expect(skyGroupLabel("국", false)).toBe("국");
    expect(skyGroupLabel("디자인팀", false)).toBe("디자인팀");
  });
  it("군바리 그룹은 국방부로 보인다", () => {
    expect(skyGroupLabel("군바리", true)).toBe("국방부");
  });
});
