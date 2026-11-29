// Postgres 연결. 로컬은 Homebrew Postgres, 배포는 Supabase 연결 문자열 (DECISIONS.md)
import postgres from "postgres";

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL!, {
    // 배포(Vercel 함수)에서는 Supabase 문서 권장대로 인스턴스당 연결 1개
    max: process.env.NODE_ENV === "production" ? 1 : 5,
    onnotice: () => {},
    prepare: false, // Supabase Transaction pooler는 prepared statement를 지원하지 않는다
    // Transaction pooler는 파이프라이닝(한 연결에 여러 쿼리를 이어 보내기)도 지원하지 않는다.
    // 동시 쿼리가 연결 수보다 많으면 postgres.js가 파이프라이닝을 해서 응답이 오지 않고 멈춘다 (NOTES.md)
    max_pipeline: 1,
  });

// 개발 서버 핫리로드 때 연결이 계속 늘어나지 않게 재사용한다
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
