import { Suspense } from "react";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { SiteHeader } from "@/components/SiteHeader";
import { requireMember } from "@/lib/participantQueries";

export default function PasswordChangePage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:px-8">
      <SiteHeader />
      <h1 className="mb-2 mt-4 font-serif text-2xl font-extrabold text-snow md:text-3xl">
        비밀번호 바꾸기
      </h1>
      <p className="mb-8 text-sm text-frost/70">
        처음 받은 번호는 다른 사람도 짐작할 수 있습니다. 나만 아는 번호로 바꿔 두세요.
      </p>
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
