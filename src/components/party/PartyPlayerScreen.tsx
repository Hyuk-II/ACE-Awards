"use client";

// 뒷풀이 참여자 폰 화면: 내 차례가 오면 주사위 던지기, 아니면 지금 차례와 우리 조 위치. 아래에 진행 화면과 같은 판
import { useEffect, useRef, useState, useTransition } from "react";
import { rollPartyDice } from "@/app/actions/partyActions";
import { BOARD_CELLS, LAPS_TO_FINISH } from "@/lib/partyBoardCells";
import { eventDetail, eventHeadline } from "@/lib/partyEventText";
import { nameWithoutGroupSuffix } from "@/lib/memberDisplayName";
import type { PartyState } from "@/lib/partyQueries";
import { DiceFace } from "./DiceFace";
import { PartyBoard } from "./PartyBoard";
import { usePartyState } from "./usePartyState";

export function PartyPlayerScreen({ meId, initial }: { meId: number; initial: PartyState }) {
  const [state, reload] = usePartyState(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // 누르면 서버가 정한 눈을 상태 새로 읽기를 기다리지 않고 바로 보여 준다
  const [justRolled, setJustRolled] = useState<number | null>(null);
  const myTeam = state.teams.find((t) => t.members.some((m) => m.id === meId)) ?? null;
  const mine = state.current?.memberId === meId;
  const myTurn = state.status === "playing" && state.phase === "roll" && mine;

  // 내 차례가 되면 폰을 한 번 떨게 한다
  const buzzed = useRef<number | null>(null);
  useEffect(() => {
    if (myTurn && buzzed.current !== state.turnNo) {
      buzzed.current = state.turnNo;
      navigator.vibrate?.(300);
    }
  }, [myTurn, state.turnNo]);

  const roll = () =>
    start(async () => {
      setError(null);
      const r = await rollPartyDice();
      if (r.error) setError(r.error);
      else if (r.roll) setJustRolled(r.roll);
      await reload();
    });

  return (
    <div className="mx-auto flex min-h-[80svh] max-w-4xl flex-col items-center px-3 py-8 text-center">
      <p className="text-sm tracking-[0.3em] text-gilt-soft">뒷풀이</p>
      {myTeam && (
        <p className="mt-1 font-serif text-2xl font-extrabold text-paper">
          {myTeam.name}
          <span className="ml-2 font-sans text-sm font-normal text-frost/70">
            {myTeam.finishedRank !== null
              ? `${myTeam.finishedRank}등 완주`
              : `${myTeam.laps}/${LAPS_TO_FINISH}바퀴 · ${BOARD_CELLS[myTeam.position].text}`}
          </span>
        </p>
      )}

      <div className="flex flex-col items-center justify-center gap-6 py-8">
        {state.status !== "playing" ? (
          <p className="font-serif text-xl text-frost/80">
            {state.status === "ended" ? "게임이 끝났습니다" : "게임 시작을 기다리는 중"}
          </p>
        ) : myTurn ? (
          <>
            <p className="font-serif text-3xl font-extrabold text-gilt">내 차례!</p>
            <button
              type="button"
              onClick={roll}
              disabled={pending}
              aria-label="주사위 던지기"
              className="w-44 rounded-[18%] focus-visible:outline-4"
            >
              <DiceFace value={pending ? justRolled : null} />
            </button>
            <p className="text-frost/80">{pending ? "" : "주사위를 누르세요"}</p>
          </>
        ) : mine && state.phase === "done" && state.lastEvent ? (
          <>
            <DiceFace value={state.lastRoll} className="w-40" />
            <p className="font-serif text-4xl font-extrabold text-paper">
              {eventHeadline(state.lastEvent)}
            </p>
            {eventDetail(state.lastEvent, state.pot).map((l) => (
              <p key={l} className="text-frost/80">
                {l}
              </p>
            ))}
          </>
        ) : (
          <>
            <DiceFace value={null} className="w-24 opacity-30" />
            <p className="font-serif text-xl text-frost/80">
              {state.current && state.phase !== "pick"
                ? `지금 차례: ${state.current.groupName} ${nameWithoutGroupSuffix(state.current.name)}`
                : "다음 사람을 뽑는 중"}
            </p>
            {state.phase === "done" && state.lastEvent && (
              <p className="text-frost/70">
                {state.lastRoll} → {eventHeadline(state.lastEvent)}
              </p>
            )}
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-[#f0a49d]">
            {error}
          </p>
        )}
      </div>

      {/* 판: 폰에서는 글자가 읽히도록 640px 폭으로 그리고 옆으로 밀어서 본다 */}
      <div className="w-full overflow-x-auto pb-6">
        <div className="mx-auto w-full min-w-[640px]">
          <PartyBoard state={state} />
        </div>
      </div>
    </div>
  );
}
