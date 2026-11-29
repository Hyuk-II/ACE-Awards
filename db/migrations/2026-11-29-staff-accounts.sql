-- 회장단을 명단 밖 운영진 계정으로 바꾼다 (DECISIONS.md "회장단은 명단 밖 운영진 계정으로 둔다").
-- 이미 만들어진 DB(공유 Supabase)에 한 번 실행한다. 여러 번 실행해도 결과가 같다.
begin;

-- 1. 국이 없는 계정을 허용한다
alter table members alter column group_id drop not null;

-- 2. 회장단 그룹 사람들을 운영진(국 없음, 관리자)으로 옮긴다.
--    배정은 다시 해야 하므로 회장단이 들어간 배정과 문구는 지운다.
delete from entries
 where writer_id in (select m.id from members m join groups g on g.id = m.group_id where g.name = '회장단')
    or target_id in (select m.id from members m join groups g on g.id = m.group_id where g.name = '회장단');
delete from assignments
 where writer_id in (select m.id from members m join groups g on g.id = m.group_id where g.name = '회장단')
    or target_id in (select m.id from members m join groups g on g.id = m.group_id where g.name = '회장단');
update members set group_id = null, is_admin = true
 where group_id in (select id from groups where name = '회장단');

-- 3. 비게 된 회장단 그룹을 지운다
delete from groups where name = '회장단' and not exists (select 1 from members where group_id = groups.id);

commit;
