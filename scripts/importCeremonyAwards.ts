// 시상식 수상 목록을 넣는다. 기존 목록은 모두 지우고 파일 내용으로 바꾼다.
// 사용법: npm run awards:import -- <CSV 파일>   (열: 받는 사람, 그룹, 상 이름, 이유, 메인[선택])
// 명단과 맞지 않는 줄이 하나라도 있으면 아무것도 바꾸지 않는다.
import { readFileSync } from "node:fs";
import { sql } from "../src/lib/db";
import { parseCeremonyCsv } from "../src/lib/ceremonyCsvParser";
import { matchCeremonyRows, type RosterMember } from "../src/lib/ceremonyMemberMatcher";

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error("사용법: npm run awards:import -- <CSV 파일>");
    process.exit(1);
  }
  const rows = parseCeremonyCsv(readFileSync(file, "utf8"));
  const roster = await sql<RosterMember[]>`
    select m.id, m.name, g.name as "groupName" from members m join groups g on g.id = m.group_id`;
  const { matched, errors } = matchCeremonyRows(rows, roster);
  if (errors.length) {
    for (const e of errors) console.error(e);
    console.error("아무것도 바꾸지 않았습니다.");
    await sql.end();
    process.exit(1);
  }

  // 예전 DB에도 바로 쓸 수 있게 표를 먼저 만든다 (db/schema.sql과 같은 정의)
  await sql`create table if not exists ceremony_awards (
    id serial primary key,
    member_id int not null references members(id) on delete cascade,
    award_title text not null,
    reason text not null,
    sort_order int not null default 0)`;
  await sql`alter table ceremony_awards add column if not exists is_main boolean not null default true`;
  await sql`alter table ceremony_awards add column if not exists reason_centered boolean not null default false`;
  await sql`alter table ceremony_awards enable row level security`;
  await sql.begin(async (tx) => {
    await tx`delete from ceremony_awards`;
    for (const m of matched)
      await tx`insert into ceremony_awards (member_id, award_title, reason, is_main, sort_order)
               values (${m.memberId}, ${m.title}, ${m.reason}, ${m.isMain}, ${m.sortOrder})`;
  });

  const awarded = new Set(matched.map((m) => m.memberId));
  const without = roster.filter((m) => !awarded.has(m.id)).map((m) => m.name);
  const mains = matched.filter((m) => m.isMain).length;
  console.log(`상 ${matched.length}개(메인 ${mains}개), 수상자 ${awarded.size}명을 넣었습니다.`);
  const noMain = roster.filter(
    (m) => awarded.has(m.id) && !matched.some((a) => a.memberId === m.id && a.isMain),
  );
  if (noMain.length) console.log(`메인 상이 없는 수상자: ${noMain.map((m) => m.name).join(", ")}`);
  if (without.length) console.log(`상이 없는 참여자 ${without.length}명: ${without.join(", ")}`);
  await sql.end();
}

main();
