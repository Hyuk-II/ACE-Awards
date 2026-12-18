import { NextResponse, type NextRequest } from "next/server";
import { isPastClose } from "@/lib/closingTime";

// 마감 시각(src/lib/closingTime.ts)이 지나면 참여자 화면(/members, /me, /write, /password)은 시상식 화면(/)으로 보낸다.
// 시상식(/, /awards/...), 집계(/results), 로그인(/login), 관리자 화면(/admin...)은 그대로 둔다.
// 저장 자체는 isWritingOpen()이 마감 시각을 보고 막는다 (서버 액션은 여기만 믿지 않는다).
const OPEN_AFTER_CLOSE = ["/awards", "/results", "/login", "/admin"];

export function proxy(request: NextRequest) {
  if (!isPastClose()) return NextResponse.next();
  const { pathname } = request.nextUrl;
  if (
    pathname === "/" ||
    OPEN_AFTER_CLOSE.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  )
    return NextResponse.next();
  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  // 정적 파일, 이미지, API(keep-alive cron)는 건드리지 않는다
  matcher: ["/((?!_next/|api/|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
