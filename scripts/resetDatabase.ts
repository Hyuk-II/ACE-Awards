// 로컬 DB의 테이블을 모두 지우고 db/schema.sql로 다시 만든다. 로컬 개발 전용.
import { readFileSync } from "node:fs";
import { sql } from "../src/lib/db";

async function main() {
  await sql.unsafe(`drop table if exists entries, assignments, members, groups, settings cascade`);
  await sql.unsafe(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  console.log("스키마를 다시 만들었습니다.");
  await sql.end();
}

main();
