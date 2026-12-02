-- 그룹 k에 0(그룹 안에서 서로 배정하지 않음)을 허용한다 (DECISIONS.md 2026-12-02 군바리).
-- 이미 만들어진 DB에 한 번 실행한다. 여러 번 실행해도 결과가 같다.
begin;
alter table groups drop constraint if exists groups_k_check;
alter table groups add constraint groups_k_check check (k between 0 and 3);
commit;
