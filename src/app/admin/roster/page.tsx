import { Suspense } from "react";
import { setGroupK, setStaffCanWrite } from "@/app/actions/adminActions";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/admin/AdminNav";
import { BulkPasswordForm } from "@/components/admin/BulkPasswordForm";
import { GroupAddForm } from "@/components/admin/GroupAddForm";
import { PasswordResetForm } from "@/components/admin/PasswordResetForm";
import { RosterImportForm } from "@/components/admin/RosterImportForm";
import { adminInputClass, adminSecondaryButtonClass } from "@/components/admin/adminFormStyles";
import { listGroups, listMemberProgress, listStaff, requireAdmin } from "@/lib/adminQueries";

export default function AdminRosterPage() {
  return (
    <main className="mx-auto max-w-md px-5 pb-16 md:max-w-2xl md:px-8 lg:max-w-6xl">
      <SiteHeader />
      <AdminNav current="/admin/roster" />
      <Suspense fallback={<p className="py-10 text-frost/60">불러오는 중</p>}>
        <AdminRoster />
      </Suspense>
    </main>
  );
}

async function AdminRoster() {
  await requireAdmin();
  const [groups, members, staff] = await Promise.all([
    listGroups(),
    listMemberProgress(),
    listStaff(),
  ]);
  const membersByGroup = Map.groupBy(members, (m) => m.groupId);

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-14">
      <section className="mt-8">
        <h1 className="font-serif text-2xl font-extrabold text-paper md:text-3xl">
          그룹과 명단{" "}
          <span className="font-sans text-base font-normal text-frost/70">{members.length}명</span>
        </h1>
        <p className="mt-2 text-sm text-frost/70">
          k는 한 사람이 꼭 써야 할 인원 수입니다. 그룹 인원이 k명 이하이면 배정할 때 (인원 − 1)로
          줄어듭니다. k를 바꾼 뒤에는 진행 현황에서 다시 배정해야 반영됩니다.
        </p>

        <ul className="mt-6 space-y-4">
          {groups.map((g) => {
            const list = membersByGroup.get(g.id) ?? [];
            return (
              <li key={g.id} className="rounded-lg bg-dusk px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <h2 className="font-semibold text-paper">
                    {g.name}{" "}
                    <span className="text-sm font-normal text-frost/70">{g.memberCount}명</span>
                  </h2>
                  <form action={setGroupK} className="flex items-center gap-2">
                    <input type="hidden" name="groupId" value={g.id} />
                    <label className="flex items-center gap-2 text-sm text-frost">
                      k
                      <select
                        name="k"
                        defaultValue={g.k}
                        className={`${adminInputClass} w-auto py-2`}
                      >
                        <option value={0}>배정 안 함</option>
                        <option value={2}>2명</option>
                        <option value={3}>3명</option>
                      </select>
                    </label>
                    <button type="submit" className={`${adminSecondaryButtonClass} py-2`}>
                      저장
                    </button>
                  </form>
                </div>
                {list.length > 0 ? (
                  <p className="mt-3 text-sm leading-7 text-frost/80">
                    {list.map((m, i) => (
                      <span key={m.id}>
                        {i > 0 && ", "}
                        {m.name}
                        {m.isAdmin && <span className="text-gilt">(관리자)</span>}
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="mt-3 text-sm text-frost/60">아직 아무도 없습니다.</p>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-6">
          <GroupAddForm />
        </div>

        <section className="mt-10">
          <h2 className="font-semibold text-paper">
            운영진 <span className="text-sm font-normal text-frost/70">{staff.length}명</span>
          </h2>
          <p className="mt-1 text-sm text-frost/70">
            명단 밖 관리자 계정(회장단)입니다. 배정·진행 현황·CSV에 들어가지 않고 문구를 받지
            않습니다. &quot;작성 허용&quot;을 켜면 누구에게나 문구를 쓸 수 있습니다. 추가는{" "}
            <code className="text-frost">npm run staff:create</code>로 합니다.
          </p>
          {staff.length === 0 ? (
            <p className="mt-3 text-sm text-frost/60">아직 없습니다.</p>
          ) : (
            <ul className="mt-3 divide-y divide-dusk-line">
              {staff.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-1">
                  <span className="text-sm text-paper">
                    {s.name}
                    <span className="ml-2 text-xs text-frost/60">
                      {s.canWrite ? "작성 가능" : "작성 안 함"}
                    </span>
                  </span>
                  <form action={setStaffCanWrite}>
                    <input type="hidden" name="memberId" value={s.id} />
                    <input type="hidden" name="canWrite" value={String(!s.canWrite)} />
                    <button type="submit" className={`${adminSecondaryButtonClass} py-2`}>
                      {s.canWrite ? "작성 허용 해제" : "작성 허용"}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      <div>
        <section className="mt-12 lg:mt-8">
          <h2 className="text-lg font-semibold text-paper">명단 일괄 등록</h2>
          <p className="mb-4 mt-1 text-sm text-frost/70">
            이미 있는 이름은 건너뜁니다. 로그인할 때 여기 쓴 이름 그대로 입력해야 합니다.
          </p>
          {groups.length === 0 ? (
            <p className="text-sm text-frost/60">먼저 그룹을 추가하세요.</p>
          ) : (
            <RosterImportForm groups={groups} />
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-semibold text-paper">비밀번호 한 번에 정하기</h2>
          <p className="mb-4 mt-1 text-sm text-frost/70">
            학번처럼 사람마다 다른 비밀번호를 줄마다 &quot;이름 비밀번호&quot;로 붙여넣습니다.
            운영진도 됩니다. 명단에 없는 이름이 하나라도 있으면 아무것도 바꾸지 않습니다.
          </p>
          <BulkPasswordForm />
        </section>

        <section className="mt-12">
          <h2 className="text-lg font-semibold text-paper">비밀번호 초기화</h2>
          <p className="mb-4 mt-1 text-sm text-frost/70">
            원래 비밀번호는 아무도 볼 수 없습니다. 잊어버린 사람에게 새 번호를 정해 알려 주세요.
          </p>
          <PasswordResetForm
            members={[...members, ...staff.map((s) => ({ ...s, groupName: "운영진" }))]}
          />
        </section>
      </div>
    </div>
  );
}
