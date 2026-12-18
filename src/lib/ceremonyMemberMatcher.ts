// 수상 목록 CSV의 "받는 사람 + 그룹"을 명단의 사람에게 잇는다.
// 동명이인은 명단에 "이름(국)"으로 등록되어 있지만, 정리한 목록에는 괄호 없이 적을 수 있으므로
// 괄호를 뗀 이름과 그룹이 함께 맞으면 같은 사람으로 본다.
import type { CeremonyCsvRow } from "./ceremonyCsvParser";
import { nameWithoutGroupSuffix } from "./memberDisplayName";

export type RosterMember = { id: number; name: string; groupName: string };
export type MatchedAward = {
  memberId: number;
  title: string;
  reason: string;
  isMain: boolean;
  sortOrder: number;
};

export function matchCeremonyRows(rows: CeremonyCsvRow[], roster: RosterMember[]) {
  const matched: MatchedAward[] = [];
  const errors: string[] = [];
  const perMember = new Map<number, number>();
  for (const row of rows) {
    if (!row.title) {
      errors.push(`${row.line}줄: 상 이름이 비어 있습니다`);
      continue;
    }
    const candidates = roster.filter(
      (m) =>
        m.groupName === row.group &&
        (m.name === row.name ||
          nameWithoutGroupSuffix(m.name) === nameWithoutGroupSuffix(row.name)),
    );
    if (candidates.length !== 1) {
      errors.push(
        `${row.line}줄: ${row.group} ${row.name} — ${candidates.length === 0 ? "명단에 없습니다" : "같은 이름이 둘 이상입니다"}`,
      );
      continue;
    }
    const memberId = candidates[0].id;
    // 한 사람이 여러 상을 받으면 파일에 적힌 순서대로 보여준다
    const sortOrder = perMember.get(memberId) ?? 0;
    perMember.set(memberId, sortOrder + 1);
    matched.push({ memberId, title: row.title, reason: row.reason, isMain: row.isMain, sortOrder });
  }
  return { matched, errors };
}
