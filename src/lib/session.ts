// 로그인 세션: jose로 서명한 JWT를 httpOnly 쿠키에 담는다 (stateless)
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE_NAME = "ace_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 작성 기간(3~4일)보다 넉넉하게 2주
const key = new TextEncoder().encode(process.env.SESSION_SECRET);

export async function createSession(memberId: number) {
  const token = await new SignJWT({ memberId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(key);
  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** 유효한 세션이면 memberId, 아니면 null */
export async function readSessionMemberId(): Promise<number | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return typeof payload.memberId === "number" ? payload.memberId : null;
  } catch {
    return null;
  }
}

export async function deleteSession() {
  (await cookies()).delete(COOKIE_NAME);
}
