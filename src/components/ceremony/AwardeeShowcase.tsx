"use client";

import type { CeremonyMember } from "@/lib/ceremonyQueries";
import { ceremonyGroupLabel } from "@/lib/ceremonyGroupLabel";
import { certificateNumber } from "@/lib/certificateText";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import { AwardCertificate } from "./AwardCertificate";
import { OtherAwardList } from "./OtherAwardList";

// 한 사람의 수상: 이름, 메인 상장, 함께 받은 상. 별 화면의 겹친 창과 /awards/[id]가 같이 쓴다.

export function AwardeeShowcase({ member }: { member: CeremonyMember }) {
  const name = nameWithoutGroupSuffix(member.name);
  const groupLabel = ceremonyGroupLabel(member.groupName);
  const mains = member.awards.filter((a) => a.isMain);
  const others = member.awards.filter((a) => !a.isMain);

  return (
    <>
      <header className="text-center">
        <p className="mr-[-0.3em] text-sm tracking-[0.3em] text-gilt-soft">
          {groupLabel}
          {member.isLeader && " · 국장"}
        </p>
        <h2 className="mt-2 font-serif text-5xl font-extrabold text-gilt md:text-6xl">{name}</h2>
      </header>

      <div className="mt-10 space-y-10">
        {mains.map((a, i) => (
          <AwardCertificate
            key={a.id}
            number={certificateNumber(member.position, i, mains.length)}
            title={a.title}
            reason={a.reason}
            centered={a.reasonCentered}
            groupLabel={groupLabel}
            name={name}
            delay={150 + i * 250}
          />
        ))}
      </div>

      {others.length > 0 && <OtherAwardList awards={others} />}
    </>
  );
}
