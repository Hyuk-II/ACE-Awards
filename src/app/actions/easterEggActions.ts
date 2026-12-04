"use server";

import { sql } from "@/lib/db";
import { requireMember } from "@/lib/participantQueries";
import { isEasterEggKind } from "@/lib/starSpaceEasterEggs";

/** 메인 밤하늘에서 이스터에그가 터지면 누가 무엇을 발견했는지 남긴다 */
export async function recordEasterEgg(egg: string) {
  if (!isEasterEggKind(egg)) return;
  const me = await requireMember();
  await sql`insert into easter_egg_events (member_id, egg) values (${me.id}, ${egg})`;
}
