import { describe, expect, it } from "vitest";
import { matchCeremonyRows } from "./ceremonyMemberMatcher";

const roster = [
  { id: 1, name: "홍길동", groupName: "기획국" },
  { id: 2, name: "김철수(기획)", groupName: "기획국" },
  { id: 3, name: "김철수(복지)", groupName: "복지국" },
];
const row = (line: number, name: string, group: string, title = "상") => ({
  line,
  name,
  group,
  title,
  reason: "이유",
  isMain: true,
});

describe("matchCeremonyRows", () => {
  it("괄호 없이 적은 동명이인을 그룹으로 가린다", () => {
    const { matched, errors } = matchCeremonyRows(
      [row(2, "김철수", "복지국"), row(3, "김철수(기획)", "기획국")],
      roster,
    );
    expect(errors).toEqual([]);
    expect(matched.map((m) => m.memberId)).toEqual([3, 2]);
  });

  it("한 사람의 여러 상은 파일 순서대로 sortOrder가 붙는다", () => {
    const { matched } = matchCeremonyRows(
      [
        row(2, "홍길동", "기획국", "가"),
        row(3, "김철수", "기획국"),
        row(4, "홍길동", "기획국", "나"),
      ],
      roster,
    );
    expect(matched.filter((m) => m.memberId === 1).map((m) => [m.title, m.sortOrder])).toEqual([
      ["가", 0],
      ["나", 1],
    ]);
  });

  it("명단에 없거나 그룹이 다르거나 상 이름이 비면 줄 번호와 함께 알린다", () => {
    const { matched, errors } = matchCeremonyRows(
      [row(2, "없는사람", "기획국"), row(3, "홍길동", "복지국"), row(4, "홍길동", "기획국", "")],
      roster,
    );
    expect(matched).toEqual([]);
    expect(errors).toHaveLength(3);
    expect(errors[0]).toMatch(/^2줄/);
  });
});
