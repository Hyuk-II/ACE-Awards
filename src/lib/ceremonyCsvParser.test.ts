import { describe, expect, it } from "vitest";
import { parseCeremonyCsv } from "./ceremonyCsvParser";

describe("parseCeremonyCsv", () => {
  it("엑셀의 _x000D_ 표기와 셀 안 CR을 줄바꿈 하나로 맞춘다", () => {
    const csv =
      "받는 사람,그룹,상 이름,이유\n" + '홍길동,기획국,개 상,"첫 줄 _x000D_\n둘째 줄\r\n셋째 줄"\n';
    expect(parseCeremonyCsv(csv)[0].reason).toBe("첫 줄 \n둘째 줄\n셋째 줄");
  });

  it("BOM, 따옴표 안 쉼표·줄바꿈·따옴표, CRLF를 처리하고 다른 열은 무시한다", () => {
    const csv =
      "﻿받는 사람,그룹,상 이름,이유,작성자,메모\r\n" +
      '홍길동,기획국,웃음상,"늘 웃게 해 주어서, 고맙습니다",갑,\r\n' +
      '김철수(복지),복지국, 성실상 ,"첫 줄\n둘째 줄 ""인용""",을,메모\r\n';
    expect(parseCeremonyCsv(csv)).toEqual([
      {
        line: 2,
        name: "홍길동",
        group: "기획국",
        title: "웃음상",
        reason: "늘 웃게 해 주어서, 고맙습니다",
        isMain: true,
      },
      {
        line: 3,
        name: "김철수(복지)",
        group: "복지국",
        title: "성실상",
        reason: '첫 줄\n둘째 줄 "인용"',
        isMain: true,
      },
    ]);
  });

  it("여러 줄 셀 뒤의 줄 번호는 파일의 실제 줄을 가리킨다", () => {
    const csv = '받는 사람,그룹,상 이름,이유\nA,국,상,"1\n2\n3"\nB,국,상,이유\n';
    expect(parseCeremonyCsv(csv).map((r) => r.line)).toEqual([2, 5]);
  });

  it("빈 줄은 건너뛰고 마지막 줄바꿈이 없어도 읽는다", () => {
    const csv = "받는 사람,그룹,상 이름,이유\n\nA,국,상,이유";
    expect(parseCeremonyCsv(csv)).toHaveLength(1);
  });

  it("메인 열이 있으면 표시한 줄만 메인 상이다", () => {
    const csv = "받는 사람,그룹,상 이름,이유,메인\nA,국,가,이유,O\nA,국,나,이유,\nB,국,다,이유,1\n";
    expect(parseCeremonyCsv(csv).map((r) => r.isMain)).toEqual([true, false, true]);
  });

  it("필요한 열이 없으면 알려준다", () => {
    expect(() => parseCeremonyCsv("받는 사람,상 이름\nA,상")).toThrow("그룹, 이유");
  });
});
