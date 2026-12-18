// 주사위 한 면 (눈 1~6). value가 null이면 빈 면
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

export function DiceFace({
  value,
  rolling = false,
  className = "",
}: {
  value: number | null;
  rolling?: boolean;
  className?: string;
}) {
  const pips = value ? PIPS[value] : [];
  // 여백·간격은 주사위 폭 기준(cqw)이다. %로 주면 부모 폭을 기준으로 잡혀 눈이 찌그러진다
  return (
    <div className={`@container aspect-square ${className}`}>
      <div
        role="img"
        aria-label={value ? `주사위 ${value}` : "주사위"}
        className={`grid size-full grid-cols-3 grid-rows-3 gap-[7cqw] rounded-[18cqw] bg-paper p-[13cqw] shadow-[0_0_40px_rgb(226_201_138/0.35)] ${rolling ? "dice-roll" : ""}`}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={`rounded-full ${pips.includes(i) ? (value === 1 ? "bg-seal" : "bg-ink") : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
