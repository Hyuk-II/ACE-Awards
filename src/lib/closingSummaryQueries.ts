// 마감 후 집계 화면(/results)이 읽는 숫자. 누가 누구에게 무엇을 썼는지는 돌려주지 않는다 (개수만).
import "server-only";
import { sql } from "./db";

export type ClosingSummary = {
  /** 참여자 수 (운영진 제외) */
  participants: number;
  /** 문구를 하나 이상 쓴 참여자 수 */
  writers: number;
  /** 문구를 하나 이상 받은 참여자 수 */
  receivers: number;
  entries: number;
  requiredDone: number;
  requiredTotal: number;
};

export type GroupSummary = { name: string; members: number; received: number };

export async function getClosingSummary(): Promise<ClosingSummary> {
  const [row] = await sql<ClosingSummary[]>`
    select
      (select count(*)::int from members where group_id is not null) as participants,
      (select count(distinct e.writer_id)::int from entries e
         join members w on w.id = e.writer_id where w.group_id is not null) as writers,
      (select count(distinct target_id)::int from entries) as receivers,
      (select count(*)::int from entries) as entries,
      (select count(*)::int from assignments a
         join settings s on s.id = 1 and a.round = s.current_round
         where exists (select 1 from entries e where e.writer_id = a.writer_id and e.target_id = a.target_id)) as "requiredDone",
      (select count(*)::int from assignments a
         join settings s on s.id = 1 and a.round = s.current_round) as "requiredTotal"`;
  return row;
}

/** 그룹별 인원과 받은 문구 수 */
export async function listGroupSummaries(): Promise<GroupSummary[]> {
  return sql<GroupSummary[]>`
    select g.name,
           count(distinct m.id)::int as members,
           count(e.id)::int as received
    from groups g
    join members m on m.group_id = g.id
    left join entries e on e.target_id = m.id
    group by g.id, g.name, g.sort_order
    order by g.sort_order, g.id`;
}
