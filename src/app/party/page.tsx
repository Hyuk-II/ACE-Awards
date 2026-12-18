import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PartyHostScreen } from "@/components/party/PartyHostScreen";
import { PartyPlayerScreen } from "@/components/party/PartyPlayerScreen";
import { PartySnowfall } from "@/components/party/PartySnowfall";
import { findMember } from "@/lib/participantQueries";
import { getPartyState } from "@/lib/partyQueries";
import { readSessionMemberId } from "@/lib/session";

// 뒷풀이 주루마블 (DECISIONS.md 2026-12-18). 관리자는 판을 띄워 진행하고, 참여자는 폰에서 자기 차례에 주사위를 던진다.

export default function PartyPage() {
  return (
    <main className="min-h-dvh">
      <PartySnowfall />
      <Suspense fallback={<p className="py-20 text-center text-frost/60">불러오는 중</p>}>
        <Party />
      </Suspense>
    </main>
  );
}

async function Party() {
  const id = await readSessionMemberId();
  const me = id === null ? null : await findMember(id);
  if (!me) redirect("/login?next=party");
  const initial = await getPartyState();
  if (me.isAdmin) return <PartyHostScreen initial={initial} />;
  return <PartyPlayerScreen meId={me.id} initial={initial} />;
}
