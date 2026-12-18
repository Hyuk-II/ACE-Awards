// 주루마블 상태. 진행 화면과 참여자 폰이 1~2초마다 읽는다 (문구·상장 내용은 없다)
import { connection } from "next/server";
import { getPartyState } from "@/lib/partyQueries";

export async function GET() {
  await connection();
  return Response.json(await getPartyState(), { headers: { "Cache-Control": "no-store" } });
}
