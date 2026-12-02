import { Suspense } from "react";
import { RosterTree } from "@/components/RosterTree";
import { SiteHeader } from "@/components/SiteHeader";
import { StaffPreviewNotice } from "@/components/StaffPreviewNotice";
import { isWritingOpen, listRosterForViewer, requireMember } from "@/lib/participantQueries";
import { TREE_STAR_GROUP_NAME } from "@/lib/treeStarGroup";

export default function MembersTreePage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-5xl">
      <SiteHeader />
      <h1 className="mt-4 font-serif text-3xl font-extrabold text-snow md:text-4xl">전체 명단</h1>
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <MembersTree />
      </Suspense>
    </main>
  );
}

async function MembersTree() {
  const me = await requireMember();
  const [roster, open] = await Promise.all([listRosterForViewer(me.id), isWritingOpen()]);
  const starGroup = roster.find((g) => g.name === TREE_STAR_GROUP_NAME) ?? null;
  const groups = roster.filter((g) => g !== starGroup);
  const myGroupId = roster.find((g) => g.members.some((m) => m.id === me.id))?.id ?? null;

  return (
    <>
      {me.groupName === null && <StaffPreviewNotice />}
      <RosterTree
        groups={groups}
        starGroup={starGroup}
        viewerId={me.id}
        initialGroupId={myGroupId}
        writingOpen={open}
      />
    </>
  );
}
