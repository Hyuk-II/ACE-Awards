// Vercel Cron이 하루 한 번 호출한다. Supabase 무료 프로젝트가 1주 동안 쿼리가 없으면
// 일시 중지되므로, 작성 기간 앞뒤로 접속이 없을 때도 DB 쿼리를 만든다 (DECISIONS.md "배포 구성").
// Vercel이 CRON_SECRET 환경변수를 Authorization 헤더로 보낸다.
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const [{ members }] = await sql<{ members: number }[]>`
    select count(*)::int as members from members`;
  return Response.json({ ok: true, members, at: new Date().toISOString() });
}
