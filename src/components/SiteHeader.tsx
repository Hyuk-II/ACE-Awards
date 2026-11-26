import Link from "next/link";
import { logout } from "@/app/actions/authActions";

export function SiteHeader() {
  return (
    <header className="flex items-center justify-between py-5">
      <Link href="/me" className="font-serif text-2xl font-extrabold tracking-[0.18em] text-gilt">
        ACE
      </Link>
      <form action={logout}>
        <button type="submit" className="text-sm text-frost/70 underline-offset-4 hover:underline">
          로그아웃
        </button>
      </form>
    </header>
  );
}
