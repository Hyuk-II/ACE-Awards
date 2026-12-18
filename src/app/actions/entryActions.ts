"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import {
  canWriteEntries,
  findMember,
  isRequiredTarget,
  isWritingOpen,
  requireMember,
} from "@/lib/participantQueries";

export type EntryFormState = { error?: string } | undefined;

const TITLE_MAX = 40;
const REASON_MAX = 500;

export async function saveEntry(
  _prev: EntryFormState,
  formData: FormData,
): Promise<EntryFormState> {
  const me = await requireMember();
  if (!canWriteEntries(me)) {
    return { error: "운영진 계정은 미리보기만 가능합니다. 제출되지 않았습니다." };
  }
  if (!(await isWritingOpen())) return { error: "작성이 마감되어 제출되지 않았습니다." };

  const targetId = Number(formData.get("targetId"));
  const awardTitle = String(formData.get("awardTitle") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();

  if (!Number.isInteger(targetId) || targetId <= 0) return { error: "수상자를 선택하십시오." };
  if (targetId === me.id) return { error: "본인에게는 작성할 수 없습니다." };
  if (!(await findMember(targetId))?.groupName) return { error: "명단에 없는 사람입니다." };
  if (!awardTitle) return { error: "상 이름을 입력하십시오." };
  if (!reason) return { error: "수여 사유를 입력하십시오." };
  if (awardTitle.length > TITLE_MAX)
    return { error: `상 이름은 ${TITLE_MAX}자 이내로 입력하십시오.` };
  if (reason.length > REASON_MAX)
    return { error: `수여 사유는 ${REASON_MAX}자 이내로 입력하십시오.` };

  const kind = (await isRequiredTarget(me.id, targetId)) ? "required" : "free";
  await sql`
    insert into entries (writer_id, target_id, award_title, reason, kind)
    values (${me.id}, ${targetId}, ${awardTitle}, ${reason}, ${kind})
    on conflict (writer_id, target_id)
    do update set award_title = excluded.award_title, reason = excluded.reason,
                  kind = excluded.kind, updated_at = now()`;

  redirect(`/members?saved=${targetId}`);
}

export async function deleteEntry(formData: FormData) {
  const me = await requireMember();
  if (!canWriteEntries(me) || !(await isWritingOpen())) return;
  const entryId = Number(formData.get("entryId"));
  await sql`delete from entries where id = ${entryId} and writer_id = ${me.id}`;
  refresh();
}
