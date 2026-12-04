"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOGO_TAP_EVENT } from "@/lib/starSpaceEasterEggs";

// 헤더 왼쪽 로고 링크. 누를 때마다 ACE 로고 이스터에그용 브라우저 이벤트를 보낸다.
// 이미 메인(/members)에 있으면 이동하지 않는다 (연달아 눌러도 화면이 다시 그려지지 않게).

export function HeaderLogoLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className: string;
}) {
  const pathname = usePathname();
  return (
    <Link
      href="/members"
      className={className}
      onClick={(e) => {
        window.dispatchEvent(new Event(LOGO_TAP_EVENT));
        if (pathname === "/members") e.preventDefault();
      }}
    >
      {children}
    </Link>
  );
}
