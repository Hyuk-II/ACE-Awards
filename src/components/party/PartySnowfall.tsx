// 뒷풀이 진행 화면(관리자가 띄우는 판)에 내리는 눈. 참여자 폰 화면에는 넣지 않는다. 화면 전체에 고정, 누르기를 막지 않는다. 눈송이 자리는 고정된 수열로 정해 서버와 브라우저가 같은 HTML을 그린다
const FLAKES = Array.from({ length: 70 }, (_, i) => {
  // 정수 해시라서 어느 엔진에서도 같은 값이 나온다
  const r = (k: number) => {
    let h = Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(k, 0x85ebca6b);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  };
  return {
    left: r(1) * 100,
    size: 3 + r(2) * 6,
    duration: 9 + r(3) * 12,
    delay: -r(4) * 21,
    drift: (r(5) - 0.5) * 120,
    opacity: 0.35 + r(6) * 0.55,
  };
});

export function PartySnowfall() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="snow-fall absolute -top-4 rounded-full bg-white"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--snow-drift": `${f.drift}px`,
              filter: f.size > 7 ? "blur(1px)" : undefined,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
