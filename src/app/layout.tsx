import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_KR, Nanum_Myeongjo } from "next/font/google";
import { SnowfallBackground } from "@/components/SnowfallBackground";
import "./globals.css";

// 한글 글리프는 subsets 목록에 없지만 Google CSS의 unicode-range 조각으로 함께 받아온다
const myeongjo = Nanum_Myeongjo({
  weight: ["400", "800"],
  subsets: ["latin"],
  variable: "--font-myeongjo",
  preload: false,
});

const plex = IBM_Plex_Sans_KR({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-plex",
  preload: false,
});

export const metadata: Metadata = {
  title: "ACE Awards",
  description: "2026 학생회 롤링 상장 문구 모으기",
};

export const viewport: Viewport = {
  themeColor: "#0f2a24",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${myeongjo.variable} ${plex.variable}`}>
      <body className="min-h-dvh antialiased">
        <SnowfallBackground />
        {/* 눈 캔버스(z-0) 위에 화면 내용을 올린다 */}
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
