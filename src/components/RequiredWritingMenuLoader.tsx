// 헤더의 "꼭 쓸 사람" 버튼에 넣을 데이터를 읽는다 (서버). 로그인 안 했거나 운영진이면 아무것도 그리지 않는다.
// 세션을 읽으므로 SiteHeader 안의 <Suspense>에 둔다 (cacheComponents).
import { findMember, isWritingOpen, listRequiredTargets } from "@/lib/participantQueries";
import { readSessionMemberId } from "@/lib/session";
import { RequiredWritingMenu } from "./RequiredWritingMenu";

export async function RequiredWritingMenuLoader() {
  const id = await readSessionMemberId();
  if (id === null) return null;
  const me = await findMember(id);
  if (!me || me.groupName === null) return null;
  const [required, open] = await Promise.all([listRequiredTargets(me.id), isWritingOpen()]);
  return <RequiredWritingMenu required={required} writingOpen={open} />;
}
