"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";

export type LoginState = { error?: string; name?: string } | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const name = String(formData.get("name") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!name || !password) return { error: "이름과 비밀번호를 모두 입력하세요.", name };

  const [member] = await sql<{ id: number; password_hash: string }[]>`
    select id, password_hash from members where name = ${name}`;
  if (!member || !(await bcrypt.compare(password, member.password_hash))) {
    return {
      error: "이름이나 비밀번호가 맞지 않습니다. 명단에 등록된 이름 그대로 입력하세요.",
      name,
    };
  }

  await sql`update members set last_seen_at = now() where id = ${member.id}`;
  await createSession(member.id);
  redirect("/me");
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
