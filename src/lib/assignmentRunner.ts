// 모든 그룹에 원형 배정을 실행하고 새 배정 회차로 저장한다.
import { sql } from "./db";
import { assignRing, type AssignmentPair } from "./ringAssignment";

export async function runAssignmentForAllGroups(): Promise<{ round: number; pairs: number }> {
  return sql.begin(async (tx) => {
    const groups = await tx<
      { id: number; k: number }[]
    >`select id, k from groups order by sort_order, id`;
    const [{ current_round }] = await tx<{ current_round: number }[]>`
      select current_round from settings where id = 1 for update`;
    const round = current_round + 1;

    const all: AssignmentPair[] = [];
    for (const g of groups) {
      const members = await tx<{ id: number }[]>`select id from members where group_id = ${g.id}`;
      all.push(
        ...assignRing(
          members.map((m) => m.id),
          g.k,
        ),
      );
    }

    if (all.length > 0) {
      const rows = all.map((p) => ({ round, writer_id: p.writerId, target_id: p.targetId }));
      await tx`insert into assignments ${tx(rows, "round", "writer_id", "target_id")}`;
    }
    await tx`update settings set current_round = ${round} where id = 1`;
    return { round, pairs: all.length };
  });
}
