import Image from "next/image";
import { Suspense } from "react";
import { logout } from "@/app/actions/authActions";
import { HeaderLogoLink } from "./HeaderLogoLink";
import { RequiredWritingMenuLoader } from "./RequiredWritingMenuLoader";

export function SiteHeader() {
  return (
    <header className="relative z-10 flex items-center justify-between gap-2 py-5">
      <HeaderLogoLink className="-my-1.5 flex shrink-0 items-center gap-2.5 py-1.5 font-serif font-extrabold text-gilt">
        <Image src="/ace-logo-mark.png" alt="" width={480} height={372} className="h-7 w-auto" />
        <span className="text-2xl tracking-[0.18em]">ACE</span>
        <span className="hidden text-base tracking-[0.12em] sm:inline">Awards</span>
      </HeaderLogoLink>
      <div className="flex items-center gap-3">
        <Suspense fallback={null}>
          <RequiredWritingMenuLoader />
        </Suspense>
        <form action={logout}>
          <button
            type="submit"
            className="-mr-2 px-2 py-2.5 text-sm text-frost/70 underline-offset-4 hover:underline"
          >
            로그아웃
          </button>
        </form>
      </div>
    </header>
  );
}
