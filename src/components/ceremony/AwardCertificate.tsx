// 상장 한 장. A4 세로 비율(1:1.414)이고, 글자 크기는 상장 폭에 비례(cqw)해서 폰에서도 같은 모양으로 줄어든다.
// 작성자는 넣지 않는다 (익명성).
import { CERTIFICATE_DATE, CERTIFICATE_ISSUER, reasonFontSize } from "@/lib/certificateText";
import Image from "next/image";
import { CertificateSeal } from "./CertificateSeal";

type Props = {
  number: string;
  title: string;
  reason: string;
  groupLabel: string;
  name: string;
  /** 이유를 가운데 정렬한다 (기본은 왼쪽 정렬) */
  centered?: boolean;
  /** 여러 장이 차례로 나타나도록 늦추는 시간(ms) */
  delay?: number;
};

export function AwardCertificate({
  number,
  title,
  reason,
  groupLabel,
  name,
  centered = false,
  delay = 0,
}: Props) {
  return (
    <article
      className="certificate certificate-reveal relative aspect-[1/1.414] w-full overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* 바탕 무늬: 가운데 옅은 ACE 로고 */}
      <Image
        src="/ace-logo-mark.png"
        alt=""
        aria-hidden
        width={480}
        height={372}
        className="pointer-events-none absolute left-1/2 top-[52%] w-[62cqw] -translate-x-1/2 -translate-y-1/2 opacity-[0.08]"
      />
      {/* 금박 테두리: 굵은 선 + 안쪽 가는 선 + 네 귀 장식 */}
      <div aria-hidden className="absolute inset-[3.2cqw] border-[0.7cqw] border-gilt" />
      <div aria-hidden className="absolute inset-[5cqw] border-[0.18cqw] border-gilt/80" />
      {(
        [
          "left-[3.2cqw] top-[3.2cqw]",
          "right-[3.2cqw] top-[3.2cqw] rotate-90",
          "right-[3.2cqw] bottom-[3.2cqw] rotate-180",
          "left-[3.2cqw] bottom-[3.2cqw] -rotate-90",
        ] as const
      ).map((pos) => (
        <CornerOrnament key={pos} className={`absolute size-[9cqw] ${pos}`} />
      ))}

      <div className="relative flex h-full flex-col px-[11cqw] pb-[9cqw] pt-[9.5cqw] font-serif">
        <p className="text-[2.6cqw] tracking-[0.05em] text-ink/70">{number}</p>

        <h3 className="mt-[3cqw] text-center text-[10.5cqw] font-extrabold leading-none tracking-[0.55em] [margin-right:-0.55em]">
          상장
        </h3>

        <p className="mt-[3.5cqw] text-center text-[6cqw] font-extrabold leading-tight text-[#8a6620] [text-wrap:balance]">
          {title}
        </p>

        <dl className="mt-[3.5cqw] ml-auto grid grid-cols-[auto_auto] gap-x-[3cqw] gap-y-[0.8cqw] text-[3.7cqw] leading-snug">
          <dt className="tracking-[0.4em] text-ink/70">소속</dt>
          <dd className="font-extrabold">{groupLabel}</dd>
          <dt className="tracking-[0.4em] text-ink/70">성명</dt>
          <dd className="font-extrabold">{name}</dd>
        </dl>

        {/* 짧은 이유는 남는 칸 가운데에, 긴 이유는 칸을 꽉 채운다 */}
        <div className="mt-[4cqw] flex min-h-0 flex-1 flex-col justify-center-safe overflow-hidden">
          <p
            className={`whitespace-pre-line leading-[1.8] [text-wrap:pretty] ${centered ? "text-center" : ""}`}
            style={{ fontSize: `${reasonFontSize(reason)}cqw` }}
          >
            {reason}
          </p>
        </div>

        <p className="mt-[3cqw] text-center text-[3.7cqw] tracking-[0.12em]">{CERTIFICATE_DATE}</p>

        {/* 직인은 수여자 이름 끝 글자에 조금 걸치게 찍는다 */}
        <div className="mt-[2.5cqw] flex items-center justify-center">
          <p className="text-[5cqw] font-extrabold tracking-[0.12em]">{CERTIFICATE_ISSUER}</p>
          <CertificateSeal
            className="-my-[2.5cqw] ml-[1cqw] size-[13cqw] shrink-0"
            delay={delay + 650}
          />
        </div>
      </div>
    </article>
  );
}

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <path
        d="M2 2 H22 M2 2 V22 M8 8 H18 M8 8 V18 M8 8 L16 16"
        fill="none"
        stroke="var(--color-gilt)"
        strokeWidth="1.4"
      />
      <circle cx="17.5" cy="17.5" r="2.4" fill="var(--color-gilt)" />
    </svg>
  );
}
