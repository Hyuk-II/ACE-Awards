// 시상식 화면(/, /awards/[id])이 읽는 값. 로그인 없이 보이므로 작성자나 원래 문구(entries)는 읽지 않고
// 관리자가 정리해 넣은 ceremony_awards만 읽는다.
import "server-only";
import { cache } from "react";
import { sql } from "./db";

/** isMain이면 상장으로 띄우고, 아니면 "함께 받은 상"에 이름만 보여준다 */
export type CeremonyAward = {
  id: number;
  title: string;
  reason: string;
  isMain: boolean;
  /** 상장에서 이유를 가운데 정렬한다 */
  reasonCentered: boolean;
};

export type CeremonyMember = {
  id: number;
  /** 시상식 순서 (1부터). 상장 번호에 쓴다 */
  position: number;
  name: string;
  groupName: string;
  isLeader: boolean;
  awards: CeremonyAward[];
};

export type CeremonyGroup = { id: number; name: string; members: CeremonyMember[] };

type Row = Omit<CeremonyMember, "awards" | "position"> & {
  awards: CeremonyAward[] | null;
  groupId: number;
  groupOrder: number;
};

// 수상자 순서: 국 순서 → 국장 먼저 → 이름. 시상식에서 이 순서로 "다음 수상자"를 넘긴다
// 첫 화면은 수상자 수와 목록에서 두 번 읽으므로 한 요청 안에서는 한 번만 조회한다
const listAwardedMembers = cache(async (): Promise<Row[]> => {
  return sql<Row[]>`
    select m.id, m.name, g.id as "groupId", g.name as "groupName", g.sort_order as "groupOrder",
           (g.leader_id = m.id) is true as "isLeader",
           json_agg(json_build_object('id', a.id, 'title', a.award_title, 'reason', a.reason, 'isMain', a.is_main,
                                     'reasonCentered', a.reason_centered)
                    order by a.is_main desc, a.sort_order, a.id) as awards
    from ceremony_awards a
    join members m on m.id = a.member_id
    join groups g on g.id = m.group_id
    group by m.id, g.id
    order by g.sort_order, g.id, (g.leader_id = m.id) is true desc, m.name`;
});

const toMember = (r: Row, i: number): CeremonyMember => ({
  id: r.id,
  position: i + 1,
  name: r.name,
  groupName: r.groupName,
  isLeader: r.isLeader,
  awards: r.awards ?? [],
});

export async function listCeremonyGroups(): Promise<CeremonyGroup[]> {
  const rows = await listAwardedMembers();
  const groups: CeremonyGroup[] = [];
  rows.forEach((r, i) => {
    const last = groups.at(-1);
    if (last?.id === r.groupId) last.members.push(toMember(r, i));
    else groups.push({ id: r.groupId, name: r.groupName, members: [toMember(r, i)] });
  });
  return groups;
}

/** 한 사람의 상장과 앞뒤 수상자. 상이 없는 사람이면 null */
export async function getCeremonyMember(id: number) {
  const rows = await listAwardedMembers();
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) return null;
  const pick = (r: Row | undefined) => (r ? { id: r.id, name: r.name } : null);
  return {
    member: toMember(rows[i], i),
    prev: pick(rows[i - 1]),
    next: pick(rows[i + 1]),
    total: rows.length,
  };
}
