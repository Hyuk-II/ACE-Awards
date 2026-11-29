import { describe, expect, it } from "vitest";
import { parseRosterText } from "./rosterLineParser";

describe("parseRosterText", () => {
  it("이름만 있는 줄은 비밀번호를 null로 둔다", () => {
    expect(parseRosterText("김하늘\n이도윤")).toEqual({
      lines: [
        { name: "김하늘", password: null },
        { name: "이도윤", password: null },
      ],
      errors: [],
    });
  });

  it("탭·공백·쉼표로 나뉜 두 번째 칸을 비밀번호로 읽는다", () => {
    const { lines } = parseRosterText("김하늘\t1234\n이도윤 5678\n박서연,0000");
    expect(lines).toEqual([
      { name: "김하늘", password: "1234" },
      { name: "이도윤", password: "5678" },
      { name: "박서연", password: "0000" },
    ]);
  });

  it("빈 줄과 앞뒤 공백, 윈도우 줄바꿈을 무시한다", () => {
    const { lines, errors } = parseRosterText("  김하늘  \r\n\r\n\n이도윤\r\n");
    expect(lines.map((l) => l.name)).toEqual(["김하늘", "이도윤"]);
    expect(errors).toEqual([]);
  });

  it("칸이 셋 이상인 줄은 줄 번호와 함께 오류로 돌려준다", () => {
    const { lines, errors } = parseRosterText("김하늘\n김 민 수\n이도윤");
    expect(lines.map((l) => l.name)).toEqual(["김하늘", "이도윤"]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("2번째 줄");
  });

  it("같은 이름이 두 번 나오면 두 번째를 오류로 돌려준다", () => {
    const { lines, errors } = parseRosterText("김하늘\n김하늘 9999");
    expect(lines).toEqual([{ name: "김하늘", password: null }]);
    expect(errors[0]).toContain("2번째 줄");
  });
});
