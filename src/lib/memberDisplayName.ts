// 화면에 보여줄 이름. 동명이인은 "김민성(기획)"처럼 괄호로 국을 붙여 등록하는데 (RISKS.md),
// 국을 골라서 보는 자리에서는 괄호 부분을 뗀다.

export function nameWithoutGroupSuffix(name: string) {
  return name.replace(/\s*\([^)]*\)\s*$/, "") || name;
}
