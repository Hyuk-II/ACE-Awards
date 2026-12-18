// 뒷풀이 주루마블 준비: 주루마블 표를 만들고(db/schema.sql의 "뒷풀이 주루마블" 부분), 국방부 사람을 다른 국 조에 넣는다.
// 사용법: npm run party:team -- <이름> <국> [<이름> <국> ...]   (국은 "기획"이나 "기획국")
// 모르는 이름이나 국이 하나라도 있으면 사람은 옮기지 않는다.
import { readFileSync } from "node:fs";
import { sql } from "../src/lib/db";

async function main() {
  const args = process.argv.slice(2);
  if (args.length % 2 !== 0) {
    console.error("사용법: npm run party:team -- <이름> <국> [<이름> <국> ...]");
    process.exit(1);
  }
  const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
  const start = schema.indexOf("-- 뒷풀이 주루마블");
  await sql.unsafe(schema.slice(start));

  const pairs = [];
  for (let i = 0; i < args.length; i += 2)
    pairs.push({
      name: args[i],
      group: args[i + 1].endsWith("국") ? args[i + 1] : `${args[i + 1]}국`,
    });
  const members = await sql<{ id: number; name: string }[]>`select id, name from members`;
  const groups = await sql<{ id: number; name: string }[]>`select id, name from groups`;
  const resolved = pairs.map((p) => ({
    ...p,
    memberId: members.find((m) => m.name === p.name)?.id,
    groupId: groups.find((g) => g.name === p.group)?.id,
  }));
  const bad = resolved.filter((r) => r.memberId === undefined || r.groupId === undefined);
  if (bad.length) {
    console.error(`명단에 없는 이름이나 국: ${bad.map((b) => `${b.name} ${b.group}`).join(", ")}`);
    console.error("사람은 옮기지 않았습니다.");
    await sql.end();
    process.exit(1);
  }
  await sql.begin(async (tx) => {
    for (const r of resolved)
      await tx`
        insert into party_team_moves (member_id, group_id) values (${r.memberId!}, ${r.groupId!})
        on conflict (member_id) do update set group_id = excluded.group_id`;
  });
  const rows = await sql<{ name: string; group: string }[]>`
    select m.name, g.name as "group" from party_team_moves t
    join members m on m.id = t.member_id join groups g on g.id = t.group_id order by g.sort_order, m.name`;
  for (const r of rows) console.log(`${r.name} → ${r.group}`);
  await sql.end();
}

main();
