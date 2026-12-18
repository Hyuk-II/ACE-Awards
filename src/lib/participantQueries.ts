// 참여자 화면이 읽는 데이터. 모든 조회는 "내가 쓴 것"과 "나에게 배정된 것"만 다룬다.
// 다른 사람이 나에게 쓴 문구를 돌려주는 함수는 두지 않는다.
import "server-only";
import { redirect } from "next/navigation";
import { isPastClose } from "./closingTime";
import { sql } from "./db";
import { readSessionMemberId } from "./session";

export type Member = {
  id: number;
  name: string;
  /** null이면 운영진(명단 밖 관리자). 배정되지 않고 문구를 받지 않는다. */
  groupName: string | null;
  isAdmin: boolean;
  passwordChanged: boolean;
  /** 운영진이지만 문구를 쓸 수 있는지 (관리자 화면에서 켠다) */
  staffCanWrite: boolean;
};

/** 문구를 쓰고 저장할 수 있는 사람: 참여자 전원 + 작성이 허용된 운영진 */
export function canWriteEntries(m: Member): boolean {
  return m.groupName !== null || m.staffCanWrite;
}

export type RequiredTarget = {
  targetId: number;
  name: string;
  groupName: string;
  written: boolean;
};

export type MyEntry = {
  id: number;
  targetId: number;
  targetName: string;
  targetGroup: string;
  awardTitle: string;
  reason: string;
  kind: "required" | "free";
};

/** 로그인한 사람(참여자 또는 운영진). 세션이 없으면 로그인 화면으로 보낸다. */
export async function requireMember(): Promise<Member> {
  const id = await readSessionMemberId();
  if (id === null) redirect("/login");
  const member = await findMember(id);
  if (!member) redirect("/login");
  return member;
}

export async function findMember(id: number): Promise<Member | null> {
  const rows = await sql<Member[]>`
    select m.id, m.name, g.name as "groupName", m.is_admin as "isAdmin",
           m.password_changed as "passwordChanged", m.staff_can_write as "staffCanWrite"
    from members m left join groups g on g.id = m.group_id
    where m.id = ${id}`;
  return rows[0] ?? null;
}

export async function isWritingOpen(): Promise<boolean> {
  const [row] = await sql<
    { writing_open: boolean }[]
  >`select writing_open from settings where id = 1`;
  // 관리자가 닫지 않아도 마감 시각이 지나면 닫힌 것으로 본다
  return row.writing_open && !isPastClose();
}

export async function listRequiredTargets(writerId: number): Promise<RequiredTarget[]> {
  return sql<RequiredTarget[]>`
    select t.id as "targetId", t.name, g.name as "groupName",
           exists (select 1 from entries e where e.writer_id = a.writer_id and e.target_id = a.target_id) as written
    from assignments a
    join settings s on s.id = 1 and a.round = s.current_round
    join members t on t.id = a.target_id
    join groups g on g.id = t.group_id
    where a.writer_id = ${writerId}
    order by t.name`;
}

export async function listMyEntries(writerId: number): Promise<MyEntry[]> {
  return sql<MyEntry[]>`
    select e.id, e.target_id as "targetId", t.name as "targetName", g.name as "targetGroup",
           e.award_title as "awardTitle", e.reason, e.kind
    from entries e
    join members t on t.id = e.target_id
    join groups g on g.id = t.group_id
    where e.writer_id = ${writerId}
    order by e.updated_at desc`;
}

export async function findMyEntryFor(writerId: number, targetId: number) {
  const rows = await sql<{ awardTitle: string; reason: string }[]>`
    select award_title as "awardTitle", reason from entries
    where writer_id = ${writerId} and target_id = ${targetId}`;
  return rows[0] ?? null;
}

export async function isRequiredTarget(writerId: number, targetId: number): Promise<boolean> {
  const rows = await sql`
    select 1 from assignments a join settings s on s.id = 1 and a.round = s.current_round
    where a.writer_id = ${writerId} and a.target_id = ${targetId}`;
  return rows.length > 0;
}

/** 자유 작성 대상 목록: 나를 뺀 전원, 국별로 묶는다 */
export async function listOtherMembers(selfId: number) {
  return sql<{ id: number; name: string; groupName: string }[]>`
    select m.id, m.name, g.name as "groupName"
    from members m join groups g on g.id = m.group_id
    where m.id <> ${selfId}
    order by g.sort_order, m.name`;
}

export type RosterGroup = {
  id: number;
  name: string;
  members: { id: number; name: string; required: boolean; written: boolean; isLeader: boolean }[];
};

/** 전체 명단(운영진 제외)을 국별로. required·written은 보는 사람 기준(내 배정, 내가 썼는지)이다 */
export async function listRosterForViewer(viewerId: number): Promise<RosterGroup[]> {
  const rows = await sql<
    {
      groupId: number;
      groupName: string;
      id: number;
      name: string;
      required: boolean;
      written: boolean;
      isLeader: boolean;
    }[]
  >`
    select g.id as "groupId", g.name as "groupName", m.id, m.name,
           coalesce(g.leader_id = m.id, false) as "isLeader",
           exists (select 1 from assignments a join settings s on s.id = 1 and a.round = s.current_round
                   where a.writer_id = ${viewerId} and a.target_id = m.id) as required,
           exists (select 1 from entries e where e.writer_id = ${viewerId} and e.target_id = m.id) as written
    from members m join groups g on g.id = m.group_id
    order by g.sort_order, g.id, m.name`;
  return [...Map.groupBy(rows, (r) => r.groupId)].map(([id, list]) => ({
    id,
    name: list[0].groupName,
    members: list.map(({ id, name, required, written, isLeader }) => ({
      id,
      name,
      required,
      written,
      isLeader,
    })),
  }));
}
