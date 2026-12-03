-- 메인 트리 이스터에그 발견 기록 (DECISIONS.md 2026-12-03).
-- 이미 만들어진 DB에 한 번 실행한다. 여러 번 실행해도 결과가 같다.
create table if not exists easter_egg_events (
  id          bigserial primary key,
  member_id   int  not null references members(id) on delete cascade,
  egg         text not null,
  created_at  timestamptz not null default now()
);
create index if not exists easter_egg_events_member_idx on easter_egg_events (member_id);
alter table easter_egg_events enable row level security;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on easter_egg_events from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
  end if;
end $$;
