// 확인용 샘플 명단: 5개 국 46명 + 명단 밖 운영진(회장단) 2명, 초기 비밀번호는 모두 "1234".
// 실제 명단은 관리자 화면(2순위)에서 등록한다.
import bcrypt from "bcryptjs";
import { sql } from "../src/lib/db";

const SAMPLE: { group: string; k: number; names: string[] }[] = [
  {
    group: "기획국",
    k: 2,
    names: [
      "김하늘",
      "이도윤",
      "박서연",
      "최민준",
      "정지우",
      "강예린",
      "조현우",
      "윤소희",
      "장민서",
    ],
  },
  {
    group: "홍보국",
    k: 3,
    names: [
      "임채원",
      "한지호",
      "오유진",
      "서준혁",
      "신다은",
      "권태민",
      "황보영",
      "안시우",
      "송하린",
    ],
  },
  {
    group: "총무국",
    k: 2,
    names: [
      "류건우",
      "전수아",
      "홍예준",
      "고은채",
      "문지환",
      "양서윤",
      "손도현",
      "배나연",
      "백승민",
    ],
  },
  {
    group: "대외협력국",
    k: 2,
    names: [
      "허윤서",
      "남궁민",
      "노은호",
      "하채린",
      "곽지훈",
      "성유나",
      "차민재",
      "주아린",
      "우태윤",
    ],
  },
  {
    group: "복지국",
    k: 3,
    names: [
      "구서진",
      "민하윤",
      "변준서",
      "엄지아",
      "채도하",
      "원서아",
      "천예성",
      "방하율",
      "표지안",
      "석도경",
    ],
  },
];

// 회장단: 국이 없는 운영진 관리자 (DECISIONS.md)
const STAFF = ["이회장", "김부회장"];

async function main() {
  const hash = await bcrypt.hash("1234", 10);
  let order = 0;
  for (const g of SAMPLE) {
    const [{ id }] = await sql<{ id: number }[]>`
      insert into groups (name, k, sort_order) values (${g.group}, ${g.k}, ${order++}) returning id`;
    const rows = g.names.map((name) => ({
      name,
      group_id: id,
      password_hash: hash,
    }));
    await sql`insert into members ${sql(rows, "name", "group_id", "password_hash")}`;
  }
  const staff = STAFF.map((name) => ({ name, password_hash: hash, is_admin: true }));
  await sql`insert into members ${sql(staff, "name", "password_hash", "is_admin")}`;
  await sql`update settings set writing_open = true where id = 1`;
  const [{ count }] = await sql<{ count: string }[]>`
    select count(*) from members where group_id is not null`;
  console.log(`샘플 명단 ${count}명 + 운영진 ${STAFF.join(", ")} 등록, 작성 열림`);
  await sql.end();
}

main();
