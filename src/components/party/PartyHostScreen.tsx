"use client";

// 뒷풀이 진행 화면 (관리자, 큰 화면에 띄운다): 판 + 지금 차례 + 다음 사람 뽑기
import { useTransition } from "react";
import {
  endPartyGame,
  pickNextRoller,
  shufflePartyOrder,
  startPartyGame,
} from "@/app/actions/partyActions";
import { BOARD_CELLS, LAPS_TO_FINISH } from "@/lib/partyBoardCells";
import { eventDetail, eventHeadline } from "@/lib/partyEventText";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import type { PartyState } from "@/lib/partyQueries";
import { DiceFace } from "./DiceFace";
import { PartyBoard, TEAM_COLORS } from "./PartyBoard";
import { PartySnowfall } from "./PartySnowfall";
import { usePartyState } from "./usePartyState";

const buttonClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-gilt/60 px-6 font-serif font-extrabold tracking-[0.15em] text-gilt-soft transition hover:border-gilt hover:bg-gilt/10 disabled:opacity-40";

export function PartyHostScreen({ initial }: { initial: PartyState }) {
  const [state, reload] = usePartyState(initial);
  const [pending, start] = useTransition();
  const run = (action: () => Promise<unknown>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => {
      await action();
      await reload();
    });
  };
  const playing = state.status === "playing";
  const ordered = state.teams.length > 0 && state.teams.every((t) => t.turnOrder !== null);

  return (
    <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-4 lg:grid-cols-[1fr_340px] lg:px-8">
      <PartySnowfall />
      <PartyBoard state={state} />

      <aside className="flex flex-col gap-5">
        {playing ? (
          <TurnPanel state={state} />
        ) : (
          <p className="rounded-lg bg-dusk px-5 py-6 text-center font-serif text-xl font-extrabold text-paper">
            {state.status === "ended" ? "게임 끝" : "게임 준비"}
          </p>
        )}

        {playing && state.turnNo === 0 && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(shufflePartyOrder)}
            className={`${buttonClass} min-h-14 text-lg ${ordered ? "" : "bg-gilt/10"}`}
          >
            {ordered ? "순서 다시 정하기" : "던지기 순서 정하기"}
          </button>
        )}

        {playing && ordered && (
          <button
            type="button"
            disabled={pending}
            onClick={() => run(pickNextRoller)}
            className={`${buttonClass} min-h-14 bg-gilt/10 text-lg`}
          >
            {state.phase === "roll" ? "건너뛰고 다음 사람" : "다음 사람 뽑기"}
          </button>
        )}

        <ul className="divide-y divide-dusk-line rounded-lg border border-dusk-line">
          {state.teams
            .map((t, i) => ({ t, i }))
            .sort((a, b) => (a.t.turnOrder ?? a.i + 1) - (b.t.turnOrder ?? b.i + 1))
            .map(({ t, i }) => (
              <li
                key={t.groupId}
                className={`flex items-center gap-3 px-4 py-2.5 ${state.current?.groupId === t.groupId ? "bg-gilt/10" : ""}`}
              >
                {t.turnOrder !== null && (
                  <span className="w-5 shrink-0 text-center font-bold text-gilt-soft">
                    {t.turnOrder}
                  </span>
                )}
                <span
                  aria-hidden
                  className="size-4 shrink-0 rounded-full border-2 border-white"
                  style={{ backgroundColor: TEAM_COLORS[i % TEAM_COLORS.length] }}
                />
                <span className="font-serif font-extrabold text-paper">{t.name}</span>
                <span className="ml-auto text-right text-sm text-frost/80">
                  {t.finishedRank !== null
                    ? `${t.finishedRank}등 완주`
                    : `${t.laps}/${LAPS_TO_FINISH}바퀴 · ${BOARD_CELLS[t.position].text}`}
                </span>
              </li>
            ))}
        </ul>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              run(
                startPartyGame,
                state.status === "idle" ? undefined : "처음부터 새 게임을 시작할까요?",
              )
            }
            className={buttonClass}
          >
            새 게임
          </button>
          {playing && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(endPartyGame, "게임을 끝낼까요?")}
              className={buttonClass}
            >
              게임 끝내기
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}

function TurnPanel({ state }: { state: PartyState }) {
  const { current, phase, lastEvent, lastRoll } = state;
  if (!current || phase === "pick")
    return (
      <p className="rounded-lg bg-dusk px-5 py-6 text-center text-frost/80">
        {state.teams.some((t) => t.turnOrder === null)
          ? "던지기 순서를 정해 주세요"
          : "다음 사람을 뽑아 주세요"}
      </p>
    );
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg bg-dusk px-5 py-5 text-center">
      <p className="text-sm text-frost/70">{state.turnNo}번째 차례</p>
      <p className="font-serif text-2xl font-extrabold text-gilt">
        {current.groupName} · {nameWithoutGroupSuffix(current.name)}
      </p>
      {phase === "roll" ? (
        <>
          <DiceFace value={null} className="w-20 opacity-40" />
          <p className="text-frost/80">폰에서 주사위를 던지는 중</p>
        </>
      ) : (
        lastEvent && (
          <>
            <DiceFace value={lastRoll} className="w-24" />
            <p className="font-serif text-3xl font-extrabold text-paper">
              {eventHeadline(lastEvent)}
            </p>
            {eventDetail(lastEvent, state.pot).map((l) => (
              <p key={l} className="text-sm text-frost/80">
                {l}
              </p>
            ))}
          </>
        )
      )}
    </div>
  );
}
