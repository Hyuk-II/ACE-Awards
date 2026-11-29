// 첫 관리자 계정을 만든다. 실제 명단은 이 계정으로 로그인해 관리자 화면에서 등록한다.
// 사용법: npm run admin:create -- <이름> <그룹> <비밀번호>
// 그룹이 없으면 만든다. 같은 이름이 이미 있으면 관리자 권한만 준다.
import bcrypt from "bcryptjs";
import { sql } from "../src/lib/db";

async function main() {
  const [name, groupName, password] = process.argv.slice(2);
  if (!name || !groupName || !password) {
    console.error("사용법: npm run admin:create -- <이름> <그룹> <비밀번호>");
    process.exit(1);
  }

  const [group] = await sql<{ id: number }[]>`
    insert into groups (name, sort_order)
    values (${groupName}, (select coalesce(max(sort_order), -1) + 1 from groups))
    on conflict (name) do update set name = excluded.name
    returning id`;
  const hash = await bcrypt.hash(password, 10);
  const [row] = await sql<{ created: boolean }[]>`
    insert into members (name, group_id, password_hash, is_admin)
    values (${name}, ${group.id}, ${hash}, true)
    on conflict (name) do update set is_admin = true
    returning (xmax = 0) as created`;

  console.log(
    row.created
      ? `관리자 ${name}(${groupName})을 만들었습니다.`
      : `${name}은 이미 있어 관리자 권한만 줬습니다. 비밀번호는 바뀌지 않았습니다.`,
  );
  await sql.end();
}

main();
