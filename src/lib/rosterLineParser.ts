// 관리자가 붙여넣은 명단 텍스트를 한 줄에 한 명씩 해석한다.
// 줄 형식: "이름" 또는 "이름 비밀번호" (공백·탭·쉼표로 구분). 스프레드시트에서 두 열을 복사해도 된다.

export type RosterLine = { name: string; password: string | null };
export type RosterParseResult = { lines: RosterLine[]; errors: string[] };

export function parseRosterText(text: string): RosterParseResult {
  const lines: RosterLine[] = [];
  const errors: string[] = [];
  const seen = new Set<string>();

  text.split(/\r?\n/).forEach((raw, index) => {
    const tokens = raw
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean);
    if (tokens.length === 0) return;
    const lineNo = index + 1;
    if (tokens.length > 2) {
      errors.push(`${lineNo}번째 줄 "${raw.trim()}": 이름과 비밀번호 두 칸까지만 쓸 수 있습니다.`);
      return;
    }
    const [name, password = null] = tokens;
    if (seen.has(name)) {
      errors.push(`${lineNo}번째 줄 "${name}": 같은 이름이 위에 이미 있습니다.`);
      return;
    }
    seen.add(name);
    lines.push({ name, password });
  });

  return { lines, errors };
}
