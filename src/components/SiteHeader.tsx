import Link from "next/link";
import { logout } from "@/app/actions/authActions";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between py-5">
      <Link
        href="/me"
        className="-my-1.5 flex items-baseline gap-2 py-1.5 font-serif font-extrabold text-gilt"
      >
        <span className="text-2xl tracking-[0.18em]">ACE</span>
        <span className="text-base tracking-[0.12em]">Awards</span>
      </Link>
      <form action={logout}>
        <button
          type="submit"
          className="-mr-2 px-2 py-2.5 text-sm text-frost/70 underline-offset-4 hover:underline"
        >
          로그아웃
        </button>
      </form>
    </header>
  );
}
