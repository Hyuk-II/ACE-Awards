// 관리자 화면이 읽는 데이터.
// 익명성: "누가 몇 개 썼는지"와 "누가 무엇을 받았는지"는 따로 돌려준다.
// 작성자와 문구 내용을 같이 돌려주는 함수는 두지 않는다 (개요 문서 7번).
import "server-only";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { requireMember, type Member } from "./participantQueries";

/** 관리자만 통과시킨다. 일반 참여자는 내 상장 화면으로 보낸다. */
export async function requireAdmin(): Promise<Member> {
  const me = await requireMember();
  if (!me.isAdmin) redirect("/members");
  return me;
}

export type WritingSettings = { writingOpen: boolean; currentRound: number };

export async function getWritingSettings(): Promise<WritingSettings> {
  const [row] = await sql<WritingSettings[]>`
    select writing_open as "writingOpen", current_round as "currentRound"
    from settings where id = 1`;
  return row;
}

export type GroupRow = { id: number; name: string; k: number; memberCount: number };

export async function listGroups(): Promise<GroupRow[]> {
  return sql<GroupRow[]>`
    select g.id, g.name, g.k, count(m.id)::int as "memberCount"
    from groups g left join members m on m.group_id = g.id
    group by g.id
    order by g.sort_order, g.id`;
}

export type MemberProgress = {
  id: number;
  name: string;
  groupId: number;
  groupName: string;
  /** 현재 회차에서 배정된 필수 대상 수 */
  requiredCount: number;
  /** 그중 문구를 쓴 수 */
  requiredDone: number;
  /** 이 사람이 받은 문구 수 (필수 + 자유). 누가 썼는지는 담지 않는다. */
  receivedCount: number;
  passwordChanged: boolean;
  everLoggedIn: boolean;
  isAdmin: boolean;
};

export async function listMemberProgress(): Promise<MemberProgress[]> {
  return sql<MemberProgress[]>`
    with current_assignments as (
      select a.writer_id, a.target_id
      from assignments a join settings s on s.id = 1 and a.round = s.current_round
    )
    select m.id, m.name, g.id as "groupId", g.name as "groupName",
           (select count(*)::int from current_assignments ca where ca.writer_id = m.id) as "requiredCount",
           (select count(*)::int from current_assignments ca
             join entries e on e.writer_id = ca.writer_id and e.target_id = ca.target_id
             where ca.writer_id = m.id) as "requiredDone",
           (select count(*)::int from entries e where e.target_id = m.id) as "receivedCount",
           m.password_changed as "passwordChanged",
           (m.last_seen_at is not null) as "everLoggedIn",
           m.is_admin as "isAdmin"
    from members m join groups g on g.id = m.group_id
    order by g.sort_order, g.id, m.name`;
}

export type StaffMember = { id: number; name: string; canWrite: boolean };

/** 운영진: 국이 없는 관리자 계정 (명단 밖) */
export async function listStaff(): Promise<StaffMember[]> {
  return sql<StaffMember[]>`
    select id, name, staff_can_write as "canWrite" from members where group_id is null order by name`;
}

/** 작성된 문구가 하나라도 있는지. 재배정 경고에 쓴다. */
export async function countEntries(): Promise<number> {
  const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from entries`;
  return count;
}

export type ExportRow = {
  targetName: string;
  groupName: string;
  awardTitle: string;
  reason: string;
  /** 작성자 이름 (관리자만 받는 CSV에만 넣는다. 참여자 화면에는 절대 내보내지 않는다) */
  writerName: string;
};

/** CSV 내보내기용: 대상자, 문구, 작성자. 필수/자유 구분과 작성 시각은 넣지 않는다. */
export async function listEntriesForExport(): Promise<ExportRow[]> {
  return sql<ExportRow[]>`
    select t.name as "targetName", g.name as "groupName", e.award_title as "awardTitle", e.reason,
           w.name as "writerName"
    from entries e
    join members t on t.id = e.target_id
    join members w on w.id = e.writer_id
    join groups g on g.id = t.group_id
    order by g.sort_order, g.id, t.name, e.award_title, e.reason`;
}

export type EasterEggLogRow = {
  memberId: number;
  name: string;
  /** 운영진이면 null */
  groupName: string | null;
  egg: string;
  count: number;
  firstAt: Date;
  lastAt: Date;
};

/** 사람별·이스터에그별 발견 횟수와 처음·마지막 시각 */
export async function listEasterEggLog(): Promise<EasterEggLogRow[]> {
  return sql<EasterEggLogRow[]>`
    select m.id as "memberId", m.name, g.name as "groupName", ev.egg,
           count(*)::int as count, min(ev.created_at) as "firstAt", max(ev.created_at) as "lastAt"
    from easter_egg_events ev
    join members m on m.id = ev.member_id
    left join groups g on g.id = m.group_id
    group by m.id, m.name, g.name, g.sort_order, ev.egg
    order by max(ev.created_at) desc`;
}
