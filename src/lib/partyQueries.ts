// 뒷풀이 주루마블이 읽는 값. 진행 화면(관리자)과 주사위 화면(참여자)이 같은 상태를 1~2초마다 읽는다.
// 조는 국이다. 국방부(군바리)는 조가 아니고, 그 사람들은 party_team_moves에 적힌 국으로 들어간다.
import "server-only";
import { sql } from "./db";
import type { MoveEvent } from "./partyMove";
import { TREE_STAR_GROUP_NAME } from "./treeStarGroup";

export type PartyTeam = {
  groupId: number;
  name: string;
  position: number;
  laps: number;
  finishedRank: number | null;
  /** 새 게임 때 무작위로 정한 던지는 순서 (1부터). 게임 전이면 null */
  turnOrder: number | null;
  members: { id: number; name: string }[];
};

export type PartyState = {
  status: "idle" | "playing" | "ended";
  turnNo: number;
  phase: "pick" | "roll" | "done";
  pot: number;
  current: { groupId: number; memberId: number; name: string; groupName: string } | null;
  lastRoll: number | null;
  lastEvent: MoveEvent | null;
  teams: PartyTeam[];
};

/** 조 목록: 국방부를 뺀 국, 국방부 사람은 옮긴 국으로. 운영진(국 없음)과 party_excluded에 적힌 사람은 빠진다 */
export async function listPartyTeams(): Promise<
  { groupId: number; name: string; members: { id: number; name: string }[] }[]
> {
  const rows = await sql<{ groupId: number; name: string; memberId: number; memberName: string }[]>`
    select g.id as "groupId", g.name, m.id as "memberId", m.name as "memberName"
    from members m
    left join party_team_moves t on t.member_id = m.id
    join groups g on g.id = coalesce(t.group_id, m.group_id)
    where g.name <> ${TREE_STAR_GROUP_NAME}
      and not exists (select 1 from party_excluded x where x.member_id = m.id)
    order by g.sort_order, g.id, m.name`;
  const teams: { groupId: number; name: string; members: { id: number; name: string }[] }[] = [];
  for (const r of rows) {
    let t = teams.at(-1);
    if (t?.groupId !== r.groupId) {
      t = { groupId: r.groupId, name: r.name, members: [] };
      teams.push(t);
    }
    t.members.push({ id: r.memberId, name: r.memberName });
  }
  return teams;
}

export async function getPartyState(): Promise<PartyState> {
  const [[game], pieces, teams] = await Promise.all([
    sql<
      {
        status: PartyState["status"];
        turnNo: number;
        phase: PartyState["phase"];
        pot: number;
        groupId: number | null;
        memberId: number | null;
        memberName: string | null;
        groupName: string | null;
        lastRoll: number | null;
        lastEvent: MoveEvent | null;
      }[]
    >`
      select p.status, p.turn_no as "turnNo", p.phase, p.pot,
             p.current_group_id as "groupId", p.current_member_id as "memberId",
             m.name as "memberName", g.name as "groupName",
             p.last_roll as "lastRoll", p.last_event as "lastEvent"
      from party_game p
      left join members m on m.id = p.current_member_id
      left join groups g on g.id = p.current_group_id
      where p.id = 1`,
    sql<
      {
        groupId: number;
        position: number;
        laps: number;
        finishedRank: number | null;
        turnOrder: number | null;
      }[]
    >`
      select group_id as "groupId", position, laps, finished_rank as "finishedRank",
             turn_order as "turnOrder"
      from party_team`,
    listPartyTeams(),
  ]);
  const pieceOf = new Map(pieces.map((p) => [p.groupId, p]));
  return {
    status: game.status,
    turnNo: game.turnNo,
    phase: game.phase,
    pot: game.pot,
    current:
      game.groupId !== null && game.memberId !== null
        ? {
            groupId: game.groupId,
            memberId: game.memberId,
            name: game.memberName ?? "",
            groupName: game.groupName ?? "",
          }
        : null,
    lastRoll: game.lastRoll,
    lastEvent: game.lastEvent,
    teams: teams.map((t) => {
      const p = pieceOf.get(t.groupId);
      return {
        ...t,
        position: p?.position ?? 0,
        laps: p?.laps ?? 0,
        finishedRank: p?.finishedRank ?? null,
        turnOrder: p?.turnOrder ?? null,
      };
    }),
  };
}
