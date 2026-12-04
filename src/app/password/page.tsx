import { Suspense } from "react";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireMember } from "@/lib/participantQueries";

export default function PasswordChangePage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:px-8">
      <SiteHeader />
      <h1 className="mb-8 mt-4 font-serif text-2xl font-extrabold text-paper md:text-3xl">
        비밀번호 바꾸기
      </h1>
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <SignedInPasswordForm />
      </Suspense>
    </main>
  );
}

async function SignedInPasswordForm() {
  await requireMember();
  return <PasswordChangeForm />;
}
