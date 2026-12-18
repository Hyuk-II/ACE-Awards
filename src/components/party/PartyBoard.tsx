"use client";

// 주루마블 판 (9×6, 26칸. 디자인 캔버스 "주루마블 판 개선"). 글자와 간격은 판 폭에 비례(cqw)해서 폰에서도 같은 모양
import { Black_Han_Sans } from "next/font/google";
import Image from "next/image";
import {
  BOARD_CELLS,
  BOARD_COLS,
  BOARD_ROWS,
  cellGridSpot,
  type CellColor,
} from "@/lib/partyBoardCells";
import type { PartyState, PartyTeam } from "@/lib/partyQueries";
import { usePieceWalk } from "./usePieceWalk";

// 한글 글리프는 subsets 목록에 없지만 Google CSS의 unicode-range 조각으로 함께 받아온다
const display = Black_Han_Sans({ weight: "400", subsets: ["latin"], preload: false });

/** 조 말 색 (조 순서: 기획·복지·사무·총무·홍보) */
export const TEAM_COLORS = ["#C8384F", "#2B8A47", "#3563C9", "#7E45C2", "#D06A1E"];

const CELL_STYLE: Record<CellColor, string> = {
  paper: "bg-[#F4E9D0] text-ink",
  start: "bg-[#E2C98A] text-ink",
  red: "bg-[#B42A22] text-[#FFF8F0]",
  game: "bg-[#1F6F69] text-[#F4FBF9]",
  move: "bg-[#5E2A63] text-[#FBF1FC]",
  pot: "bg-[#C8A04B] text-ink",
  team0: "bg-[#F6C9CF] text-ink",
  team1: "bg-[#CDE9CB] text-ink",
  team2: "bg-[#CCDAF6] text-ink",
  team3: "bg-[#DFCFF2] text-ink",
  team4: "bg-[#F8D5B8] text-ink",
};

const CORNERS = new Set([
  0,
  BOARD_ROWS - 1,
  BOARD_ROWS + BOARD_COLS - 2,
  2 * BOARD_ROWS + BOARD_COLS - 3,
]);

const BULBS: [number, number, string][] = [
  [35, 35, "#E2C98A"],
  [118, 52, "#D6455B"],
  [201, 42, "#3FA866"],
  [271, 20, "#F4E9D0"],
  [354, 11, "#E2C98A"],
  [437, 23, "#D6455B"],
  [507, 45, "#3FA866"],
  [590, 55, "#F4E9D0"],
  [673, 42, "#E2C98A"],
  [743, 20, "#D6455B"],
  [826, 8, "#3FA866"],
  [909, 15, "#F4E9D0"],
];
const SPARKLES: [number, number, number, number][] = [
  [70, 440, 10, 0.7],
  [150, 500, 6, 0.5],
  [240, 420, 7, 0.55],
  [330, 512, 11, 0.75],
  [120, 330, 5, 0.4],
  [820, 470, 9, 0.6],
  [880, 380, 6, 0.45],
  [700, 510, 7, 0.5],
  [860, 150, 10, 0.65],
  [760, 200, 5, 0.4],
  [90, 160, 8, 0.55],
  [610, 470, 5, 0.4],
];

function Piece({ team, index, big }: { team: PartyTeam; index: number; big: boolean }) {
  return (
    <span
      title={team.name}
      className={`flex aspect-square w-[2cqw] items-center justify-center rounded-full border-[0.16cqw] border-white text-[1cqw] font-bold leading-none text-white shadow transition-transform duration-300 ${big ? "relative z-10 scale-[2.4] shadow-[0_0_1.2cqw_rgb(255_255_255/0.7)]" : ""}`}
      style={{ backgroundColor: TEAM_COLORS[index % TEAM_COLORS.length] }}
    >
      {team.name.slice(0, 1)}
    </span>
  );
}

export function PartyBoard({ state }: { state: PartyState }) {
  const walk = usePieceWalk(state);
  const highlight = !walk && state.phase === "done" && state.lastEvent ? state.lastEvent.to : null;
  // 걷는 중인 말은 연출 칸에, 나머지는 실제 칸에
  const cellOf = (t: PartyTeam) =>
    walk?.groupId === t.groupId ? walk.cell : t.finishedRank === null ? t.position : null;
  const finished = state.teams
    .filter((t) => t.finishedRank !== null)
    .sort((a, b) => a.finishedRank! - b.finishedRank!);

  return (
    <div className="@container w-full">
      <div
        className="grid aspect-[1216/836] w-full gap-[0.49cqw] rounded-[1.48cqw] bg-[#0E1730] p-[0.49cqw]"
        style={{
          gridTemplateColumns: `repeat(${BOARD_COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${BOARD_ROWS}, minmax(0, 1fr))`,
        }}
      >
        {BOARD_CELLS.map((cell, i) => {
          const { row, col } = cellGridSpot(i);
          const team = cell.color.startsWith("team") ? Number(cell.color.slice(4)) : null;
          return (
            <div
              key={i}
              className={`relative flex flex-col items-center justify-center gap-[0.3cqw] rounded-[0.82cqw] px-[0.66cqw] text-center font-bold leading-tight ${CELL_STYLE[cell.color]} ${CORNERS.has(i) ? "text-[1.64cqw]" : "text-[1.56cqw]"} ${highlight === i ? "z-[1] ring-[0.45cqw] ring-gilt-soft" : ""} ${walk?.cell === i ? "z-[2]" : ""}`}
              style={{ gridRow: row + 1, gridColumn: col + 1 }}
            >
              {team !== null && (
                <span
                  aria-hidden
                  className="size-[1cqw] rounded-full"
                  style={{ backgroundColor: TEAM_COLORS[team] }}
                />
              )}
              <span className="break-keep text-balance">{cell.text}</span>
              {cell.sub && (
                <span className="text-[1.15cqw] font-semibold opacity-75">{cell.sub}</span>
              )}
              {(cell.kind === "pot" || cell.kind === "potDrink") && (
                <span className="text-[1.15cqw] font-semibold opacity-75">지금 {state.pot}잔</span>
              )}
              <div className="absolute inset-x-[0.4cqw] bottom-[0.6cqw] flex flex-wrap justify-center gap-[0.25cqw]">
                {state.teams.map((t, ti) =>
                  cellOf(t) === i ? (
                    <Piece
                      key={t.groupId}
                      team={t}
                      index={ti}
                      big={walk?.groupId === t.groupId && walk.big}
                    />
                  ) : null,
                )}
              </div>
            </div>
          );
        })}

        {/* 가운데: 옅은 로고, 전구 줄, 반짝이, 제목. 안쪽 크기는 가운데 폭 기준(cqw) */}
        <div
          className="@container relative overflow-hidden rounded-[1cqw] bg-[#131F40]"
          style={{ gridRow: `2 / ${BOARD_ROWS}`, gridColumn: `2 / ${BOARD_COLS}` }}
        >
          <Image
            src="/ace-logo-mark.png"
            alt=""
            aria-hidden
            width={480}
            height={372}
            className="absolute left-1/2 top-1/2 h-auto w-[52cqw] -translate-x-1/2 -translate-y-1/2 opacity-10"
          />
          <svg
            aria-hidden
            viewBox="0 0 944 554"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {SPARKLES.map(([x, y, r, o]) => (
              <path
                key={`${x}-${y}`}
                d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`}
                fill="#F4E9D0"
                opacity={o}
              />
            ))}
          </svg>
          <svg aria-hidden viewBox="0 0 944 110" className="absolute inset-x-0 top-[0.6cqw] w-full">
            <path
              d="M 0 20 Q 118 78 236 30 Q 354 -10 472 34 Q 590 78 708 30 Q 826 -10 944 24"
              stroke="#6E7891"
              strokeWidth="2"
              fill="none"
            />
            {BULBS.map(([x, y, c]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y + 9} r="16" fill={c} opacity="0.18" />
                <ellipse cx={x} cy={y + 9} rx="6" ry="9" fill={c} />
                <rect x={x - 3} y={y - 1} width="6" height="5" rx="1" fill="#6E7891" />
              </g>
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="rounded-full border-[0.16cqw] border-gilt px-[1.5cqw] py-[0.4cqw] text-[1.7cqw] font-bold tracking-[0.2em] text-gilt-soft">
              2026 첨단융합대학 학생회
            </p>
            <h2
              className={`${display.className} mt-[1.2cqw] leading-[1.02] text-[#F4E9D0] [text-shadow:0_0.45cqw_0_#6B1F1A]`}
            >
              <span className="block text-[8.5cqw]">ACE</span>
              <span className="block text-[11.5cqw] text-gilt-soft">주루마블</span>
            </h2>
            {finished.length > 0 && (
              <p className="mt-[1.5cqw] flex flex-wrap justify-center gap-x-[2cqw] text-[2.1cqw] font-bold text-gilt-soft">
                {finished.map((t) => (
                  <span key={t.groupId}>
                    {t.finishedRank}등 {t.name}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
