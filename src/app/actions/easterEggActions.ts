"use server";

import { sql } from "@/lib/db";
import { readSessionMemberId } from "@/lib/session";
import { isEasterEggKind } from "@/lib/starSpaceEasterEggs";

/** 메인 밤하늘에서 이스터에그가 터지면 누가 무엇을 발견했는지 남긴다.
 *  시상식 별 화면은 로그인 없이 보므로 로그인하지 않은 사람은 기록하지 않는다 (로그인 화면으로 보내지 않는다) */
export async function recordEasterEgg(egg: string) {
  if (!isEasterEggKind(egg)) return;
  const memberId = await readSessionMemberId();
  if (memberId === null) return;
  await sql`insert into easter_egg_events (member_id, egg) values (${memberId}, ${egg})`;
}
