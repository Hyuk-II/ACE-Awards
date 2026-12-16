import { NextResponse, type NextRequest } from "next/server";
import { isPastClose } from "@/lib/closingTime";

// 마감 시각(src/lib/closingTime.ts)이 지나면 참여자 화면은 모두 집계 화면(/results)으로 보낸다.
// 관리자 화면(/admin...)과 관리자 로그인("/?admin", 로그인 제출 POST)은 그대로 둔다.
// 저장 자체는 isWritingOpen()이 마감 시각을 보고 막는다 (서버 액션은 여기만 믿지 않는다).
export function proxy(request: NextRequest) {
  if (!isPastClose()) return NextResponse.next();
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/results" || pathname.startsWith("/admin")) return NextResponse.next();
  if (pathname === "/" && (request.method !== "GET" || searchParams.has("admin")))
    return NextResponse.next();
  return NextResponse.redirect(new URL("/results", request.url));
}

export const config = {
  // 정적 파일, 이미지, API(keep-alive cron)는 건드리지 않는다
  matcher: ["/((?!_next/|api/|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
