import { describe, expect, it } from "vitest";
import { buildAwardCsv } from "./awardCsvWriter";

describe("buildAwardCsv", () => {
  it("BOM과 머리글로 시작하고 줄을 CRLF로 나눈다", () => {
    const csv = buildAwardCsv([
      { targetName: "김하늘", groupName: "기획국", awardTitle: "새벽 응답상", reason: "늘 답함" },
    ]);
    expect(csv).toBe("﻿받는 사람,그룹,상 이름,이유\r\n김하늘,기획국,새벽 응답상,늘 답함\r\n");
  });

  it("쉼표·따옴표·줄바꿈이 있는 칸은 따옴표로 감싸고 따옴표를 두 번 쓴다", () => {
    const csv = buildAwardCsv([
      {
        targetName: "이도윤",
        groupName: "홍보국",
        awardTitle: '"갓" 디자인상',
        reason: "포스터,\n현수막",
      },
    ]);
    expect(csv.split("\r\n")[1]).toBe('이도윤,홍보국,"""갓"" 디자인상","포스터,\n현수막"');
  });

  it("작성자 열이 없다", () => {
    expect(buildAwardCsv([])).not.toContain("작성");
  });
});
