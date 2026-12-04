import Link from "next/link";

const LINKS = [
  { href: "/admin", label: "진행 현황" },
  { href: "/admin/roster", label: "명단·그룹" },
  { href: "/admin/eggs", label: "이스터에그" },
  { href: "/members", label: "사용자 화면" },
] as const;

/** 관리자 화면 상단 탭. current는 지금 화면의 주소 */
export function AdminNav({ current }: { current: "/admin" | "/admin/roster" | "/admin/eggs" }) {
  return (
    <nav className="-mx-1 flex flex-wrap gap-1 border-b border-dusk-line pb-2">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.href === current ? "page" : undefined}
          className={
            l.href === current
              ? "rounded-md bg-dusk px-3 py-2.5 text-sm font-semibold text-paper"
              : "rounded-md px-3 py-2.5 text-sm text-frost/70 hover:text-paper"
          }
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
