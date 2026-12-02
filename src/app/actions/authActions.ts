"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { createSession, deleteSession, readSessionMemberId } from "@/lib/session";

export type LoginState = { error?: string; name?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!name || !password) return { error: "이름과 비밀번호를 모두 입력하세요.", name };

  const [member] = await sql<{ id: number; password_hash: string; group_id: number | null }[]>`
    select id, password_hash, group_id from members where name = ${name}`;
  if (!member || !(await bcrypt.compare(password, member.password_hash))) {
    return {
      error: "이름이나 비밀번호가 맞지 않습니다. 명단에 등록된 이름 그대로 입력하세요.",
      name,
    };
  }

  await sql`update members set last_seen_at = now() where id = ${member.id}`;
  await createSession(member.id);
  redirect(member.group_id === null ? "/admin" : "/members"); // 운영진은 관리자 화면으로
}

export type PasswordChangeState = { error?: string } | undefined;

const PASSWORD_MIN = 4;

export async function changePassword(
  _prev: PasswordChangeState,
  formData: FormData,
): Promise<PasswordChangeState> {
  const memberId = await readSessionMemberId();
  if (memberId === null) redirect("/");
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < PASSWORD_MIN)
    return { error: `새 비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.` };
  if (next !== confirm) return { error: "새 비밀번호 두 칸이 서로 다릅니다." };

  const [member] = await sql<{ password_hash: string }[]>`
    select password_hash from members where id = ${memberId}`;
  if (!member || !(await bcrypt.compare(current, member.password_hash))) {
    return { error: "지금 비밀번호가 맞지 않습니다." };
  }
  if (current === next) return { error: "지금 비밀번호와 다른 비밀번호를 쓰세요." };

  const hash = await bcrypt.hash(next, 10);
  await sql`update members set password_hash = ${hash}, password_changed = true where id = ${memberId}`;
  redirect("/members?password=changed");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
