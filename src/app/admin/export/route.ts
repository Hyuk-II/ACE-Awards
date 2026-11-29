// 관리자용 CSV 내보내기: 받는 사람별 상 이름과 이유 (작성자 정보 없음)
import { listEntriesForExport } from "@/lib/adminQueries";
import { buildAwardCsv } from "@/lib/awardCsvWriter";
import { findMember } from "@/lib/participantQueries";
import { readSessionMemberId } from "@/lib/session";

export async function GET() {
  const memberId = await readSessionMemberId();
  const member = memberId === null ? null : await findMember(memberId);
  if (!member?.isAdmin) return new Response("관리자만 받을 수 있습니다.", { status: 403 });

  const csv = buildAwardCsv(await listEntriesForExport());
  const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
  const filename = encodeURIComponent(`ACE-Awards-문구-${date}.csv`);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename*=UTF-8''${filename}`,
      "Cache-Control": "no-store",
    },
  });
}
