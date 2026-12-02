-- 운영진 중 문구를 쓸 수 있는 사람 표시 (DECISIONS.md 2026-12-02 운영진 작성 허용).
-- 이미 만들어진 DB에 한 번 실행한다. 여러 번 실행해도 결과가 같다.
alter table members add column if not exists staff_can_write boolean not null default false;
