// 직인. 찍혀 있으면 작성 완료, 빈 테두리면 아직 안 쓴 상태.
export function SealMark({ stamped, animate = false }: { stamped: boolean; animate?: boolean }) {
  if (!stamped) {
    return (
      <span
        aria-hidden
        className="inline-block size-11 shrink-0 rounded-full border border-dashed border-gilt/60"
      />
    );
  }
  return (
    <svg
      viewBox="0 0 44 44"
      aria-hidden
      className={`size-11 shrink-0 -rotate-12 ${animate ? "stamp-in" : ""}`}
    >
      <circle cx="22" cy="22" r="19.5" fill="none" stroke="var(--color-seal)" strokeWidth="2.5" />
      <circle cx="22" cy="22" r="15.5" fill="none" stroke="var(--color-seal)" strokeWidth="1" />
      <text
        x="22"
        y="27"
        textAnchor="middle"
        fontFamily="var(--font-serif)"
        fontWeight="800"
        fontSize="13"
        fill="var(--color-seal)"
      >
        완료
      </text>
    </svg>
  );
}
