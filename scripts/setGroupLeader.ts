// 국장을 정한다. 메인 별 공간에서 국을 열면 국장 별이 별자리 가운데에서 강조된다.
// 사용법: npm run leader:set -- <이름> [<이름> ...]   (그 사람이 속한 국의 국장이 된다)
// groups.leader_id 칸이 없는 DB면 먼저 만든다. 모르는 이름이 하나라도 있으면 아무것도 바꾸지 않는다.
import { sql } from "../src/lib/db";

async function main() {
  const names = process.argv.slice(2);
  if (names.length === 0) {
    console.error("사용법: npm run leader:set -- <이름> [<이름> ...]");
    process.exit(1);
  }
  await sql`alter table groups add column if not exists leader_id int references members(id) on delete set null`;
  const found = await sql<{ id: number; name: string; groupId: number | null }[]>`
    select id, name, group_id as "groupId" from members where name in ${sql(names)}`;
  const missing = names.filter((n) => !found.some((m) => m.name === n));
  const noGroup = found.filter((m) => m.groupId === null).map((m) => m.name);
  if (missing.length || noGroup.length) {
    if (missing.length) console.error(`명단에 없는 이름: ${missing.join(", ")}`);
    if (noGroup.length) console.error(`국이 없는 운영진: ${noGroup.join(", ")}`);
    console.error("아무것도 바꾸지 않았습니다.");
    await sql.end();
    process.exit(1);
  }
  await sql.begin(async (tx) => {
    for (const m of found) await tx`update groups set leader_id = ${m.id} where id = ${m.groupId}`;
  });
  const rows = await sql<{ group: string; leader: string }[]>`
    select g.name as "group", m.name as leader from groups g join members m on m.id = g.leader_id
    order by g.sort_order, g.id`;
  for (const r of rows) console.log(`${r.group}: ${r.leader}`);
  await sql.end();
}

main();
