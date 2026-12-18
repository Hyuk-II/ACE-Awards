// 주루마블 판 (7×5 칸, 가운데에 3바퀴 안내와 지옥문 카드 길). 글자는 판 폭에 비례(cqw)해서 폰에서도 같은 모양
import {
  BOARD_CELLS,
  HELL_CARDS,
  LAPS_TO_FINISH,
  cellGridSpot,
  type CellColor,
} from "@/lib/partyBoardCells";
import type { PartyState, PartyTeam } from "@/lib/partyQueries";

const CELL_BG: Record<CellColor, string> = {
  cream: "bg-[#fde9b4]",
  amber: "bg-[#fbc94e]",
  green: "bg-[#7fd97a]",
  sky: "bg-[#8fcdf7]",
  red: "bg-[#ef3b2c] text-white",
};

/** 조 말 색 (조 순서대로) */
export const TEAM_COLORS = ["#e11d48", "#16a34a", "#2563eb", "#9333ea", "#ea580c", "#0891b2"];

export function teamInitial(name: string) {
  return name.slice(0, 1);
}

function Piece({ team, index }: { team: PartyTeam; index: number }) {
  return (
    <span
      title={team.name}
      className="flex aspect-square w-[2.6cqw] min-w-3 items-center justify-center rounded-full border-[0.25cqw] border-white text-[1.3cqw] font-extrabold leading-none text-white shadow"
      style={{ backgroundColor: TEAM_COLORS[index % TEAM_COLORS.length] }}
    >
      {teamInitial(team.name)}
    </span>
  );
}

export function PartyBoard({ state }: { state: PartyState }) {
  const highlight =
    state.phase === "done" && state.lastEvent && state.lastEvent.hellCard === null
      ? state.lastEvent.to
      : null;
  const hellHighlight = state.phase === "done" ? (state.lastEvent?.hellCard ?? null) : null;
  const pieces = (filter: (t: PartyTeam) => boolean) =>
    state.teams.map((t, i) => (filter(t) ? <Piece key={t.groupId} team={t} index={i} /> : null));

  return (
    <div className="@container w-full">
      <div className="grid aspect-[7/5] w-full grid-cols-7 grid-rows-5 gap-[0.4cqw] rounded-[1cqw] bg-ink p-[0.5cqw] text-ink">
        {BOARD_CELLS.map((cell, i) => {
          const { row, col } = cellGridSpot(i);
          return (
            <div
              key={i}
              className={`relative flex flex-col items-center justify-center rounded-[0.5cqw] px-[0.4cqw] text-center font-extrabold leading-tight ${CELL_BG[cell.color]} ${highlight === i ? "z-[1] ring-[0.5cqw] ring-gilt-soft" : ""}`}
              style={{ gridRow: row + 1, gridColumn: col + 1 }}
            >
              <span className="text-[1.75cqw]">{cell.text}</span>
              {cell.sub && <span className="text-[1.25cqw] opacity-80">{cell.sub}</span>}
              {cell.kind === "pot" || cell.kind === "potDrink" ? (
                <span className="text-[1.2cqw] opacity-70">지금 {state.pot}잔</span>
              ) : null}
              <div className="absolute inset-x-[0.3cqw] bottom-[0.3cqw] flex flex-wrap justify-center gap-[0.3cqw]">
                {pieces((t) => t.finishedRank === null && t.position === i && t.hellCard === null)}
              </div>
            </div>
          );
        })}

        {/* 가운데: 안내와 지옥문 카드 길 */}
        <div
          className="flex flex-col items-center justify-center gap-[1.2cqw] rounded-[0.5cqw] bg-[#fde3a0] px-[2cqw]"
          style={{ gridRow: "2 / 5", gridColumn: "2 / 7" }}
        >
          <p className="text-center font-extrabold leading-tight">
            <span className="block text-[4cqw]">{LAPS_TO_FINISH}바퀴</span>
            <span className="block text-[2.2cqw]">기본 주 1잔 씩</span>
          </p>
          <div className="flex w-full items-end justify-center gap-[0.8cqw]">
            {HELL_CARDS.map((card, c) => (
              <div
                key={card}
                className={`relative flex aspect-[3/4] w-[8cqw] flex-col items-center justify-center rounded-[0.8cqw] border-[0.35cqw] border-[#8e4bb0] bg-[#e2c4ee] px-[0.3cqw] text-center text-[1.35cqw] font-extrabold leading-tight ${hellHighlight === c ? "ring-[0.5cqw] ring-gilt-soft" : ""}`}
              >
                <span className="text-[1cqw] opacity-60">{c + 1}</span>
                {card}
                <div className="absolute inset-x-0 -bottom-[1.4cqw] flex justify-center gap-[0.2cqw]">
                  {pieces((t) => t.hellCard === c)}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[1.3cqw] font-bold opacity-70">
            지옥문에 멈추면 다음 주사위는 카드 길로
          </p>
          {state.teams.some((t) => t.finishedRank !== null) && (
            <div className="flex flex-wrap justify-center gap-[1cqw] text-[1.4cqw] font-extrabold">
              {[...state.teams]
                .filter((t) => t.finishedRank !== null)
                .sort((a, b) => a.finishedRank! - b.finishedRank!)
                .map((t) => (
                  <span key={t.groupId}>
                    {t.finishedRank}등 {t.name}
                  </span>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
