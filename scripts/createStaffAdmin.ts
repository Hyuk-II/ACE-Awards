// 운영진 관리자 계정을 만든다. 운영진은 국이 없어 명단·배정·현황·CSV에 들어가지 않는다 (회장단).
// 사용법: npm run staff:create -- <이름> <비밀번호>
// 같은 이름이 이미 있으면 바꾸지 않고 알려 준다.
import bcrypt from "bcryptjs";
import { sql } from "../src/lib/db";

async function main() {
  const [name, password] = process.argv.slice(2);
  if (!name || !password) {
    console.error("사용법: npm run staff:create -- <이름> <비밀번호>");
    process.exit(1);
  }

  const [existing] = await sql<{ group_id: number | null; is_admin: boolean }[]>`
    select group_id, is_admin from members where name = ${name}`;
  if (existing) {
    console.log(
      existing.group_id === null
        ? `${name}은 이미 운영진입니다. 바꾸지 않았습니다.`
        : `${name}은 명단(국)에 있는 사람입니다. 운영진으로 옮기려면 db/migrations를 참고하세요.`,
    );
  } else {
    const hash = await bcrypt.hash(password, 10);
    await sql`insert into members (name, group_id, password_hash, is_admin)
              values (${name}, null, ${hash}, true)`;
    console.log(`운영진 관리자 ${name}을 만들었습니다.`);
  }
  await sql.end();
}

main();
