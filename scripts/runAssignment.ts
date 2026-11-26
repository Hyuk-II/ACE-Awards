// 모든 그룹에 랜덤 배정을 실행한다. (관리자 화면이 생기기 전까지 쓰는 명령)
import { sql } from "../src/lib/db";
import { runAssignmentForAllGroups } from "../src/lib/assignmentRunner";

async function main() {
  const { round, pairs } = await runAssignmentForAllGroups();
  console.log(`배정 ${round}회차: ${pairs}건`);
  await sql.end();
}

main();
