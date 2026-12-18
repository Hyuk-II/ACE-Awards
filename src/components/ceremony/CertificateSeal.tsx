// 상장 수여자 직인. 사용자가 준 첨단융합대학 학생회 직인 이미지 (public/ceremony-seal.png).
// 종이 위에 찍힌 것처럼 보이게 곱하기 합성을 하고, 찍히는 동작(.seal-press)을 준다.
import Image from "next/image";
import { SEAL_IMAGE } from "@/lib/certificateText";

export function CertificateSeal({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <Image
      src={SEAL_IMAGE}
      alt=""
      width={236}
      height={238}
      className={`seal-press opacity-90 mix-blend-multiply ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}
