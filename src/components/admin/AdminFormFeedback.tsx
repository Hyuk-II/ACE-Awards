import type { AdminFormState } from "@/app/actions/adminActions";

/** 관리자 폼 실행 결과(성공 문구, 오류, 줄별 세부 내용)를 보여준다 */
export function AdminFormFeedback({ state }: { state: AdminFormState }) {
  if (!state) return null;
  return (
    <div className="mt-3 text-sm" role={state.error ? "alert" : "status"}>
      {state.error && <p className="text-[#f0a49d]">{state.error}</p>}
      {state.message && <p className="text-gilt-soft">{state.message}</p>}
      {state.details && state.details.length > 0 && (
        <ul className="mt-1 list-disc space-y-0.5 pl-5 text-frost/80">
          {state.details.map((d) => (
            <li key={d} className="break-words">
              {d}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
