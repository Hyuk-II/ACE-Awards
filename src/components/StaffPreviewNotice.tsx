import Link from "next/link";

// 운영진(명단 밖 관리자)이 참여자 화면을 볼 때 띄우는 안내
export function StaffPreviewNotice() {
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-md border border-gilt/60 bg-fir px-4 py-3 text-sm text-snow sm:flex-row sm:items-center sm:justify-between">
      <p>
        참여자에게 보이는 화면입니다. 운영진 계정은 명단 밖이라 배정이 없고, 문구를 저장해도 남지
        않습니다.
      </p>
      <Link
        href="/admin"
        className="shrink-0 self-start rounded-md bg-gilt px-4 py-2.5 font-semibold text-pine hover:bg-gilt-soft sm:self-auto"
      >
        관리자 화면으로
      </Link>
    </div>
  );
}
