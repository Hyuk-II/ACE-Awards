// 내보내기 CSV 문자열을 만든다 (관리자 전용, 작성자 포함). 엑셀에서 한글이 깨지지 않게 BOM을 붙인다.
import type { ExportRow } from "./adminQueries";

const HEADER = ["받는 사람", "그룹", "상 이름", "이유", "작성자"];

function cell(value: string) {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function buildAwardCsv(rows: ExportRow[]): string {
  const lines = [
    HEADER,
    ...rows.map((r) => [r.targetName, r.groupName, r.awardTitle, r.reason, r.writerName]),
  ].map((cols) => cols.map(cell).join(","));
  return "﻿" + lines.join("\r\n") + "\r\n";
}
