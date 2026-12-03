"use client";

import { useCallback, useState } from "react";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import { estimateTagWidth, layoutNameBurst } from "@/lib/nameBurstLayout";
import type { RosterGroup } from "@/lib/participantQueries";
import {
  isRequiredAllWritten,
  isTourComplete,
  toursStorageKey,
  treeFillForWrittenCount,
} from "@/lib/treeEasterEggs";
import { GiftNameBurst } from "./spiralTree/GiftNameBurst";
import { SpiralParticleTree, type BurstOrigin } from "./spiralTree/SpiralParticleTree";

// 메인 화면: 나선 입자 트리 아래 선물상자 하나가 국 하나, 맨 위 별이 군바리.
// 상자나 별을 누르면 그 자리에서 이름표가 튀어나오고, 이름을 누르면 작성 화면으로 간다.

type Props = {
  groups: RosterGroup[];
  starGroup: RosterGroup | null;
  viewerId: number;
  writingOpen: boolean;
};

export function RosterTree({ groups, starGroup, viewerId, writingOpen }: Props) {
  const all = starGroup ? [starGroup, ...groups] : groups;
  const [opened, setOpened] = useState<{ id: number; origin: BurstOrigin } | null>(null);
  const [tourComplete, setTourComplete] = useState(false);
  const openedGroup = opened ? (all.find((g) => g.id === opened.id) ?? null) : null;

  // 국 순례 이스터에그: 열어본 국(군바리 제외)을 브라우저에 모은다
  const groupIdsKey = groups.map((g) => g.id).join(",");
  const select = useCallback(
    (id: number | null, origin: BurstOrigin | null) => {
      // 같은 것을 다시 누르거나 빈 곳을 누르면 닫는다
      setOpened((cur) => (id === null || !origin || cur?.id === id ? null : { id, origin }));
      if (id === null) return;
      const groupIds = groupIdsKey.split(",").map(Number);
      if (!groupIds.includes(id)) return;
      try {
        const key = toursStorageKey(viewerId);
        const seen = new Set<number>(JSON.parse(localStorage.getItem(key) ?? "[]"));
        seen.add(id);
        localStorage.setItem(key, JSON.stringify([...seen]));
        if (isTourComplete(seen, groupIds)) setTourComplete(true);
      } catch {}
    },
    [groupIdsKey, viewerId],
  );
  const close = useCallback(() => setOpened(null), []);

  // 튀어나온 이름표 자리: 선물상자 이름표 아래로 줄을 쌓고, 넘치는 만큼 트리 아래 공간을 늘린다
  const burst =
    opened && openedGroup
      ? (() => {
          const widths = openedGroup.members.map((m) =>
            m.id === viewerId
              ? estimateTagWidth("나", false)
              : estimateTagWidth(nameWithoutGroupSuffix(m.name), m.written),
          );
          const { spots, bottom } = layoutNameBurst({
            widths,
            centerX: opened.origin.width / 2,
            top: opened.origin.rowsTop,
            width: opened.origin.width,
          });
          return { widths, spots, extra: Math.max(0, bottom + 12 - opened.origin.height) };
        })()
      : null;

  // 이스터에그: 보는 사람이 쓴 수와 필수 작성 상태 (받은 수는 쓰지 않는다)
  const everyone = all.flatMap((g) => g.members);
  const writtenCount = everyone.filter((m) => m.written).length;
  const requiredDone = isRequiredAllWritten(everyone.filter((m) => m.required));

  return (
    <SpiralParticleTree
      gifts={groups.map((g) => ({ id: g.id, label: g.name }))}
      star={starGroup ? { id: starGroup.id, label: starGroup.name } : null}
      selectedId={opened?.id ?? null}
      onSelect={select}
      fill={treeFillForWrittenCount(writtenCount)}
      writtenCount={writtenCount}
      requiredDone={requiredDone}
      // 국 순례 색 물결은 이름표를 닫은 뒤에
      tourComplete={tourComplete && opened === null}
      viewerId={viewerId}
      extraBottom={burst?.extra ?? 0}
    >
      {opened && openedGroup && burst && (
        <GiftNameBurst
          key={opened.id}
          group={openedGroup}
          origin={opened.origin}
          widths={burst.widths}
          spots={burst.spots}
          viewerId={viewerId}
          writingOpen={writingOpen}
          onClose={close}
        />
      )}
    </SpiralParticleTree>
  );
}
