// Postgres 연결. 로컬은 Homebrew Postgres, 배포는 Supabase 연결 문자열 (DECISIONS.md)
import postgres from "postgres";

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL!, {
    max: 5,
    onnotice: () => {},
    prepare: false, // Supabase Transaction pooler는 prepared statement를 지원하지 않는다
  });

// 개발 서버 핫리로드 때 연결이 계속 늘어나지 않게 재사용한다
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
