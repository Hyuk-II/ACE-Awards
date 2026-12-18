// 시상식 수상 목록 CSV를 읽는다. 관리자 CSV(/admin/export)와 같은 열 이름을 쓴다:
// 받는 사람, 그룹, 상 이름, 이유. 다른 열(작성자, 메모)은 무시한다.
// "메인" 열은 있어도 되고 없어도 된다. 있으면 O·1·Y 등이 적힌 줄만 상장으로 띄우는 메인 상이고,
// 없으면 모든 줄이 메인 상이다.
// 엑셀에서 저장한 파일을 그대로 받으므로 BOM, 따옴표 안 쉼표·줄바꿈, CRLF를 처리한다.

export type CeremonyCsvRow = {
  /** 파일의 줄 번호 (머리글이 1). 오류 안내에 쓴다 */
  line: number;
  name: string;
  group: string;
  title: string;
  reason: string;
  /** 상장으로 띄우는 상인지. 아니면 시상식 화면에 상 이름만 나온다 */
  isMain: boolean;
};

const COLUMNS = { name: "받는 사람", group: "그룹", title: "상 이름", reason: "이유" } as const;
const MAIN_COLUMN = "메인";
const MAIN_MARKS = new Set(["o", "ㅇ", "○", "●", "1", "y", "yes", "true", "메인"]);

/** RFC 4180 CSV를 셀 배열로. 각 행에 시작 줄 번호를 붙인다 */
function splitCsv(text: string): { line: number; cells: string[] }[] {
  const rows: { line: number; cells: string[] }[] = [];
  let cells: string[] = [];
  let cell = "";
  let quoted = false;
  let line = 1;
  let rowLine = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else {
        if (c === "\n") line++;
        cell += c;
      }
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      cells.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      cells.push(cell);
      rows.push({ line: rowLine, cells });
      cells = [];
      cell = "";
      line++;
      rowLine = line;
    } else cell += c;
  }
  if (cell !== "" || cells.length > 0) {
    cells.push(cell);
    rows.push({ line: rowLine, cells });
  }
  return rows;
}

/**
 * 엑셀이 셀 안 제어 문자를 적는 표기(_x000D_ 등, OOXML의 _xHHHH_)를 원래 문자로 되돌리고,
 * 셀 안 줄바꿈을 \n 하나로 맞춘 뒤 앞뒤 공백을 지운다. 되돌리지 않으면 화면에 "_x000D_"가 그대로 보인다
 */
function cleanCell(raw: string | undefined): string {
  return (raw ?? "")
    .replace(/_x([0-9A-Fa-f]{4})_/g, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\r\n?/g, "\n")
    .trim();
}

export function parseCeremonyCsv(text: string): CeremonyCsvRow[] {
  const [header, ...body] = splitCsv(text.replace(/^﻿/, ""));
  if (!header) throw new Error("빈 파일입니다.");
  const head = header.cells.map((h) => h.trim());
  const index = Object.fromEntries(
    Object.entries(COLUMNS).map(([key, label]) => [key, head.indexOf(label)]),
  ) as Record<keyof typeof COLUMNS, number>;
  const missing = Object.entries(COLUMNS)
    .filter(([key]) => index[key as keyof typeof COLUMNS] < 0)
    .map(([, label]) => label);
  if (missing.length) throw new Error(`머리글에 없는 열: ${missing.join(", ")}`);
  const mainIndex = head.indexOf(MAIN_COLUMN);

  return body
    .filter((r) => r.cells.some((c) => c.trim() !== ""))
    .map((r) => ({
      line: r.line,
      name: cleanCell(r.cells[index.name]),
      group: cleanCell(r.cells[index.group]),
      title: cleanCell(r.cells[index.title]),
      reason: cleanCell(r.cells[index.reason]),
      isMain: mainIndex < 0 || MAIN_MARKS.has((r.cells[mainIndex] ?? "").trim().toLowerCase()),
    }));
}
