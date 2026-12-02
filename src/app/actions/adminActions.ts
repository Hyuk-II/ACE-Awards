"use server";

import bcrypt from "bcryptjs";
import { refresh } from "next/cache";
import { countEntries, requireAdmin } from "@/lib/adminQueries";
import { runAssignmentForAllGroups } from "@/lib/assignmentRunner";
import { sql } from "@/lib/db";
import { parseRosterText } from "@/lib/rosterLineParser";

export type AdminFormState =
  | {
      error?: string;
      message?: string;
      details?: string[];
      /** React 19는 액션이 끝나면 폼을 비운다. 다시 채울 입력값 (NOTES.md) */
      values?: Record<string, string>;
    }
  | undefined;

const PASSWORD_MIN = 4;

export async function setWritingOpen(formData: FormData) {
  await requireAdmin();
  const open = formData.get("open") === "true";
  await sql`update settings set writing_open = ${open} where id = 1`;
  refresh();
}

export async function runAssignment(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  if ((await countEntries()) > 0 && formData.get("confirmReassign") !== "on") {
    return { error: "이미 쓴 문구가 있습니다. 확인 칸을 체크해야 재배정됩니다." };
  }
  const { round, pairs } = await runAssignmentForAllGroups();
  refresh();
  return { message: `${round}회차 배정을 만들었습니다. 필수 작성 ${pairs}건.` };
}

export async function addGroup(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "그룹 이름을 쓰세요." };
  const rows = await sql`
    insert into groups (name, sort_order)
    values (${name}, (select coalesce(max(sort_order), -1) + 1 from groups))
    on conflict (name) do nothing
    returning id`;
  if (rows.length === 0) return { error: `"${name}" 그룹이 이미 있습니다.`, values: { name } };
  refresh();
  return { message: `"${name}" 그룹을 추가했습니다.` };
}

export async function setGroupK(formData: FormData) {
  await requireAdmin();
  const groupId = Number(formData.get("groupId"));
  const k = Number(formData.get("k"));
  if (![0, 2, 3].includes(k)) return; // 0: 그룹 안에서 서로 배정하지 않음
  await sql`update groups set k = ${k} where id = ${groupId}`;
  refresh();
}

export async function importRoster(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const groupId = Number(formData.get("groupId"));
  const defaultPassword = String(formData.get("defaultPassword") ?? "").trim();
  const makeAdmin = formData.get("isAdmin") === "on";
  const rosterText = String(formData.get("roster") ?? "");
  const { lines, errors } = parseRosterText(rosterText);
  const values = {
    groupId: String(groupId || ""),
    roster: rosterText,
    defaultPassword,
    isAdmin: makeAdmin ? "on" : "",
  };

  if (!Number.isInteger(groupId) || groupId <= 0) return { error: "그룹을 고르세요.", values };
  if (errors.length > 0)
    return { error: "고칠 줄이 있어 등록하지 않았습니다.", details: errors, values };
  if (lines.length === 0) return { error: "등록할 이름을 한 줄에 한 명씩 붙여넣으세요.", values };
  if (lines.some((l) => l.password === null) && !defaultPassword) {
    return { error: "비밀번호가 없는 줄이 있습니다. 공통 초기 비밀번호를 쓰세요.", values };
  }
  const short = lines.filter((l) => (l.password ?? defaultPassword).length < PASSWORD_MIN);
  if (short.length > 0) {
    return {
      error: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`,
      details: short.map((l) => l.name),
      values,
    };
  }

  // 같은 비밀번호는 한 번만 해시한다 (공통 초기 비밀번호면 1번)
  const hashes = new Map<string, string>();
  for (const l of lines) {
    const pw = l.password ?? defaultPassword;
    if (!hashes.has(pw)) hashes.set(pw, await bcrypt.hash(pw, 10));
  }
  const rows = lines.map((l) => ({
    name: l.name,
    group_id: groupId,
    password_hash: hashes.get(l.password ?? defaultPassword)!,
    is_admin: makeAdmin,
  }));

  const inserted = await sql<{ name: string }[]>`
    insert into members ${sql(rows, "name", "group_id", "password_hash", "is_admin")}
    on conflict (name) do nothing
    returning name`;
  const insertedNames = new Set(inserted.map((r) => r.name));
  const skipped = lines.filter((l) => !insertedNames.has(l.name)).map((l) => l.name);

  refresh();
  return {
    message: `${inserted.length}명을 등록했습니다.${skipped.length > 0 ? ` 이미 있는 이름 ${skipped.length}명은 건너뛰었습니다.` : ""}`,
    details: skipped,
    // 다음 그룹을 이어서 등록하기 쉽게 명단 칸과 관리자 체크만 비운다
    values: { ...values, roster: "", isAdmin: "" },
  };
}

export async function resetMemberPassword(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const memberId = Number(formData.get("memberId"));
  const password = String(formData.get("password") ?? "").trim();
  const values = { memberId: String(memberId || ""), password };
  if (!Number.isInteger(memberId) || memberId <= 0) return { error: "사람을 고르세요.", values };
  if (password.length < PASSWORD_MIN)
    return { error: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`, values };

  const hash = await bcrypt.hash(password, 10);
  const [row] = await sql<{ name: string }[]>`
    update members set password_hash = ${hash}, password_changed = false
    where id = ${memberId} returning name`;
  if (!row) return { error: "명단에 없는 사람입니다.", values };
  refresh();
  return { message: `${row.name} 님의 비밀번호를 초기화했습니다.` };
}

/** "이름 비밀번호" 줄을 붙여넣어 여러 사람의 비밀번호를 한 번에 정한다 (학번 등). 운영진도 포함 */
export async function setPasswordsInBulk(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const text = String(formData.get("lines") ?? "");
  const { lines, errors } = parseRosterText(text);
  const values = { lines: text };

  const missing = lines
    .filter((l) => l.password === null)
    .map((l) => `${l.name}: 비밀번호가 없습니다.`);
  const short = lines
    .filter((l) => l.password !== null && l.password.length < PASSWORD_MIN)
    .map((l) => `${l.name}: 비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`);
  const problems = [...errors, ...missing, ...short];
  if (problems.length > 0)
    return { error: "고칠 줄이 있어 바꾸지 않았습니다.", details: problems, values };
  if (lines.length === 0) return { error: '한 줄에 "이름 비밀번호"를 붙여넣으세요.', values };

  const known = new Set(
    (
      await sql<
        { name: string }[]
      >`select name from members where name in ${sql(lines.map((l) => l.name))}`
    ).map((r) => r.name),
  );
  const unknown = lines.filter((l) => !known.has(l.name)).map((l) => l.name);
  if (unknown.length > 0)
    return {
      error: "명단에 없는 이름이 있어 바꾸지 않았습니다.",
      details: unknown.map((n) => `${n}: 명단에 없습니다. 등록된 이름 그대로 쓰세요.`),
      values,
    };

  const rows = await Promise.all(
    lines.map(async (l) => ({ name: l.name, hash: await bcrypt.hash(l.password!, 10) })),
  );
  await sql.begin(async (tx) => {
    for (const r of rows) {
      await tx`update members set password_hash = ${r.hash}, password_changed = false where name = ${r.name}`;
    }
  });
  refresh();
  return { message: `${rows.length}명의 비밀번호를 바꿨습니다.` };
}

/** 운영진의 문구 작성 허용을 켜고 끈다 (운영진은 배정·받기와 상관없이 쓰기만 한다) */
export async function setStaffCanWrite(formData: FormData) {
  await requireAdmin();
  const memberId = Number(formData.get("memberId"));
  const canWrite = formData.get("canWrite") === "true";
  await sql`update members set staff_can_write = ${canWrite} where id = ${memberId} and group_id is null`;
  refresh();
}
