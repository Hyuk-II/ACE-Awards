// 모든 그룹에 랜덤 배정을 실행한다. 관리자 화면의 "배정 실행"과 같다 (재배정 경고 없음).
import { sql } from "../src/lib/db";
import { runAssignmentForAllGroups } from "../src/lib/assignmentRunner";

async function main() {
  const { round, pairs } = await runAssignmentForAllGroups();
  console.log(`배정 ${round}회차: ${pairs}건`);
  await sql.end();
}

main();
