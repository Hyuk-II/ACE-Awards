// 상장 수여자 직인. 네모난 붉은 도장에 두 줄 글자 (src/lib/certificateText.ts의 SEAL_LINES).
import { SEAL_LINES } from "@/lib/certificateText";

export function CertificateSeal({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <svg
      viewBox="0 0 60 60"
      aria-hidden
      className={`${className} opacity-90 mix-blend-multiply`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <rect
        x="3"
        y="3"
        width="54"
        height="54"
        rx="5"
        fill="none"
        stroke="var(--color-seal)"
        strokeWidth="3.5"
      />
      <rect
        x="8"
        y="8"
        width="44"
        height="44"
        rx="2"
        fill="none"
        stroke="var(--color-seal)"
        strokeWidth="1.2"
      />
      {SEAL_LINES.map((line, i) => (
        <text
          key={line}
          x="30"
          y={i === 0 ? 27 : 44}
          textAnchor="middle"
          fontFamily="var(--font-serif)"
          fontWeight="800"
          fontSize={i === 0 ? 14 : 12}
          letterSpacing="1"
          fill="var(--color-seal)"
        >
          {line}
        </text>
      ))}
    </svg>
  );
}
