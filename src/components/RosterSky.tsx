"use client";

import { useCallback, useMemo, useState } from "react";
import { COMPACT_TAG_BELOW_PX } from "@/lib/constellationLayout";
import { groupConstellation } from "@/lib/groupConstellation";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import { estimateTagWidth } from "@/lib/nameTagWidth";
import type { RosterGroup } from "@/lib/participantQueries";
import { skyGroupLabel } from "@/lib/skyGroupLabel";
import { NameTagBurst } from "./starSpace/NameTagBurst";
import { StarSpace, type BurstOrigin } from "./starSpace/StarSpace";

// 메인 화면: 검은 3차원 별 공간. 국 별을 누르면 별자리가 퍼지고 별 자리에 이름표가 뜬다.
// 이름을 누르면 작성 화면으로 간다. 국장은 별자리 허브 자리의 큰 별이다.

type Props = {
  groups: RosterGroup[];
  beltGroup: RosterGroup | null;
  viewerId: number;
  writingOpen: boolean;
  /** 있으면 이름을 누를 때 작성 화면 대신 이것을 부른다 (시상식 별 화면) */
  onPick?: (memberId: number) => void;
  /** true면 별이 ACE 로고로 모여 머문다 (시상식 첫 화면) */
  logoHold?: boolean;
};

export function RosterSky({
  groups: rawGroups,
  beltGroup: rawBelt,
  viewerId,
  writingOpen,
  onPick,
  logoHold,
}: Props) {
  // 별 순서와 이름표 순서를 맞춘다: 국장이 별자리 허브 자리에 오도록
  const groups = useMemo(
    () => rawGroups.map((g) => ({ ...g, members: groupConstellation(g, false).members })),
    [rawGroups],
  );
  const beltGroup = useMemo(
    () => (rawBelt ? { ...rawBelt, members: groupConstellation(rawBelt, true).members } : null),
    [rawBelt],
  );
  const all = beltGroup ? [beltGroup, ...groups] : groups;
  const [opened, setOpened] = useState<{ id: number; origin: BurstOrigin } | null>(null);
  const openedGroup = opened ? (all.find((g) => g.id === opened.id) ?? null) : null;

  // 같은 것을 다시 누르거나 빈 곳을 누르면 닫는다
  const select = useCallback((id: number | null, origin: BurstOrigin | null) => {
    setOpened((cur) => (id === null || !origin || cur?.id === id ? null : { id, origin }));
  }, []);
  const close = useCallback(() => setOpened(null), []);

  // 좁은 화면에서는 이름표를 작게 (별자리 크기도 같은 기준으로 정한다)
  const compact = (opened?.origin.width ?? Infinity) < COMPACT_TAG_BELOW_PX;

  return (
    <StarSpace
      groups={groups}
      belt={beltGroup}
      selectedId={opened?.id ?? null}
      onSelect={select}
      viewerId={viewerId}
      logoHold={logoHold}
    >
      {opened && openedGroup && (
        <NameTagBurst
          key={opened.id}
          group={{
            ...openedGroup,
            name: skyGroupLabel(openedGroup.name, openedGroup.id === beltGroup?.id),
          }}
          widths={openedGroup.members.map((m) =>
            m.id === viewerId
              ? estimateTagWidth("나", false, compact)
              : estimateTagWidth(nameWithoutGroupSuffix(m.name), m.written, compact),
          )}
          compact={compact}
          spots={opened.origin.spots}
          delayMs={opened.origin.delayMs}
          viewerId={viewerId}
          writingOpen={writingOpen}
          onClose={close}
          onPick={onPick}
          drops={opened.origin.drops}
        />
      )}
    </StarSpace>
  );
}
