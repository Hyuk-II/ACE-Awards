"use server";

// 뒷풀이 주루마블 (DECISIONS.md 2026-12-18).
// 관리자: 새 게임, 순서 정하기(조 던지는 순서를 무작위로, 첫 주사위 전까지 다시 정할 수 있음),
// 다음 사람 뽑기(정한 순서대로 다음 조, 조 안에서는 덜 던진 사람 중 무작위).
// 참여자: 자기 차례에만 주사위를 던진다. 눈은 서버가 정한다.
import { randomInt } from "node:crypto";
import { requireAdmin } from "@/lib/adminQueries";
import { sql } from "@/lib/db";
import { applyRoll } from "@/lib/partyMove";
import { listPartyTeams } from "@/lib/partyQueries";
import { readSessionMemberId } from "@/lib/session";

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function startPartyGame() {
  await requireAdmin();
  const teams = await listPartyTeams();
  await sql.begin(async (tx) => {
    await tx`delete from party_team`;
    await tx`delete from party_roll_log`;
    for (const t of teams) await tx`insert into party_team (group_id) values (${t.groupId})`;
    await tx`
      update party_game set status = 'playing', turn_no = 0, phase = 'pick', round_left = '{}',
        current_group_id = null, current_member_id = null, last_roll = null, last_event = null,
        pot = 0, updated_at = now()
      where id = 1`;
  });
}

/** 조 던지는 순서를 무작위로 정한다. 첫 사람을 뽑기 전까지만 */
export async function shufflePartyOrder() {
  await requireAdmin();
  await sql.begin(async (tx) => {
    const [game] = await tx<{ status: string; turnNo: number }[]>`
      select status, turn_no as "turnNo" from party_game where id = 1 for update`;
    if (game.status !== "playing" || game.turnNo !== 0) return;
    const teams = await tx<{ groupId: number }[]>`select group_id as "groupId" from party_team`;
    for (const [i, t] of shuffle(teams).entries())
      await tx`update party_team set turn_order = ${i + 1} where group_id = ${t.groupId}`;
  });
}

export async function endPartyGame() {
  await requireAdmin();
  await sql`update party_game set status = 'ended', phase = 'pick', updated_at = now() where id = 1`;
}

/** 다음 조와 그 조에서 던질 사람을 뽑는다. 이미 뽑힌 사람이 아직 안 던졌어도 넘어간다 (관리자 판단) */
export async function pickNextRoller() {
  await requireAdmin();
  const teams = await listPartyTeams();
  await sql.begin(async (tx) => {
    const [game] = await tx<{ status: string; turnNo: number; currentGroupId: number | null }[]>`
      select status, turn_no as "turnNo", current_group_id as "currentGroupId"
      from party_game where id = 1 for update`;
    if (game.status !== "playing") return;
    // 새 게임 때 정한 순서대로 지금 조 다음 조. 완주한 조는 건너뛰고, 끝까지 가면 처음으로
    const order = await tx<{ groupId: number; turnOrder: number }[]>`
      select group_id as "groupId", coalesce(turn_order, 0) as "turnOrder" from party_team
      order by turn_order, group_id`;
    if (order.some((o) => o.turnOrder === 0)) return; // 순서를 아직 안 정함
    const currentOrder = order.find((o) => o.groupId === game.currentGroupId)?.turnOrder ?? 0;
    const playing = order.flatMap((o) => {
      const t = teams.find((x) => x.groupId === o.groupId);
      return t && t.members.length > 0 ? [{ ...t, turnOrder: o.turnOrder }] : [];
    });
    const unfinished = new Set(
      (
        await tx<{ groupId: number }[]>`
          select group_id as "groupId" from party_team where finished_rank is null`
      ).map((r) => r.groupId),
    );
    const candidates = playing.filter((t) => unfinished.has(t.groupId));
    if (candidates.length === 0) return;
    const team = candidates.find((t) => t.turnOrder > currentOrder) ?? candidates[0];
    const groupId = team.groupId;
    // 조 안에서 덜 던진 사람부터
    const counts = new Map(
      (
        await tx<{ memberId: number; n: number }[]>`
          select member_id as "memberId", count(*)::int as n from party_roll_log
          where group_id = ${groupId} group by member_id`
      ).map((r) => [r.memberId, r.n]),
    );
    const least = Math.min(...team.members.map((m) => counts.get(m.id) ?? 0));
    const pool = team.members.filter((m) => (counts.get(m.id) ?? 0) === least);
    const member = pool[randomInt(pool.length)];
    await tx`
      update party_game set phase = 'roll', turn_no = ${game.turnNo + 1},
        current_group_id = ${groupId}, current_member_id = ${member.id},
        last_roll = null, last_event = null, updated_at = now()
      where id = 1`;
  });
}

export type RollResult = { error?: string; roll?: number };

export async function rollPartyDice(): Promise<RollResult> {
  const me = await readSessionMemberId();
  if (me === null) return { error: "로그인이 필요합니다." };
  return sql.begin(async (tx) => {
    const [game] = await tx<
      {
        status: string;
        phase: string;
        memberId: number | null;
        groupId: number | null;
        pot: number;
        turnNo: number;
      }[]
    >`
      select status, phase, current_member_id as "memberId", current_group_id as "groupId", pot,
             turn_no as "turnNo"
      from party_game where id = 1 for update`;
    if (
      game.status !== "playing" ||
      game.phase !== "roll" ||
      game.memberId !== me ||
      game.groupId === null
    )
      return { error: "지금은 차례가 아닙니다." };
    const [piece] = await tx<{ position: number; laps: number }[]>`
      select position, laps from party_team where group_id = ${game.groupId}`;
    const roll = randomInt(1, 7);
    const moved = applyRoll(piece, roll, game.pot);
    let rank: number | null = null;
    if (moved.event.finished) {
      const [{ n }] = await tx<{ n: number }[]>`
        select count(*)::int as n from party_team where finished_rank is not null`;
      rank = n + 1;
    }
    await tx`
      update party_team set position = ${moved.piece.position}, laps = ${moved.piece.laps},
        finished_rank = coalesce(finished_rank, ${rank})
      where group_id = ${game.groupId}`;
    await tx`
      insert into party_roll_log (turn_no, group_id, member_id, roll)
      values (${game.turnNo}, ${game.groupId}, ${me}, ${roll})`;
    const [{ left }] = await tx<{ left: number }[]>`
      select count(*)::int as left from party_team where finished_rank is null`;
    await tx`
      update party_game set phase = 'done', last_roll = ${roll}, last_event = ${tx.json(moved.event)},
        pot = ${moved.pot}, status = ${left === 0 ? "ended" : "playing"}, updated_at = now()
      where id = 1`;
    return { roll };
  });
}
