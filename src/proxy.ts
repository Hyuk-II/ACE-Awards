import { NextResponse, type NextRequest } from "next/server";
import { isPastClose } from "@/lib/closingTime";
import { isCeremonyRevealed } from "@/lib/ceremonyRevealTime";

// 마감 시각(src/lib/closingTime.ts)이 지나면 참여자 화면(/members, /me, /write, /password)은 시상식 화면(/)으로 보낸다.
// 시상식 공개 시각(src/lib/ceremonyRevealTime.ts) 전에는 시상식 화면(/, /awards...)도 집계 화면(/results)으로 보낸다.
// 집계(/results), 로그인(/login), 관리자 화면(/admin...)은 언제나 그대로 둔다.
// 저장 자체는 isWritingOpen()이 마감 시각을 보고 막는다 (서버 액션은 여기만 믿지 않는다).
const ALWAYS_OPEN = ["/results", "/login", "/admin"];

const under = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

export function proxy(request: NextRequest) {
  if (!isPastClose()) return NextResponse.next();
  const { pathname } = request.nextUrl;
  if (ALWAYS_OPEN.some((p) => under(pathname, p))) return NextResponse.next();
  const ceremony = pathname === "/" || under(pathname, "/awards");
  if (!isCeremonyRevealed()) return NextResponse.redirect(new URL("/results", request.url));
  if (ceremony) return NextResponse.next();
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  // 정적 파일, 이미지, API(keep-alive cron)는 건드리지 않는다
  matcher: ["/((?!_next/|api/|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
