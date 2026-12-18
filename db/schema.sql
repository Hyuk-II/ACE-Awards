-- ACE 상장 수집 시스템 스키마 (PostgreSQL 14+ / Supabase)

create table if not exists groups (
  id          serial primary key,
  name        text not null unique,          -- 국 이름. 회장단(운영진)은 국이 없다
  k           int  not null default 2 check (k between 0 and 3),   -- 0이면 그 그룹은 필수 배정 없음 (군바리)
  sort_order  int  not null default 0
);

create table if not exists members (
  id                serial primary key,
  name              text not null unique,    -- 로그인 ID. 동명이인은 구분자를 붙여 등록 (RISKS.md)
  group_id          int  references groups(id),   -- null이면 운영진: 명단 밖 관리자, 문구를 쓰지도 받지도 않음
  password_hash     text not null,
  password_changed  boolean not null default false,
  last_seen_at      timestamptz,
  is_admin          boolean not null default false,
  staff_can_write   boolean not null default false   -- 운영진 중 문구를 쓸 수 있는 사람 (받지는 않음)
);

-- 국장: 메인 별 공간에서 국을 열면 별자리 가운데 강조된다 (DECISIONS.md 2026-12-03, npm run leader:set)
alter table groups add column if not exists leader_id int references members(id) on delete set null;

-- 필수 작성 배정. round가 바뀌면 이전 배정은 기록으로만 남는다.
create table if not exists assignments (
  round      int not null,
  writer_id  int not null references members(id) on delete cascade,
  target_id  int not null references members(id) on delete cascade,
  primary key (round, writer_id, target_id),
  check (writer_id <> target_id)
);

-- 상장 문구. 작성자→대상자 한 쌍당 1개 (DECISIONS.md)
create table if not exists entries (
  id           serial primary key,
  writer_id    int  not null references members(id) on delete cascade,
  target_id    int  not null references members(id) on delete cascade,
  award_title  text not null,
  reason       text not null,
  kind         text not null check (kind in ('required', 'free')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (writer_id, target_id),
  check (writer_id <> target_id)
);

-- 메인 트리 이스터에그를 누가 언제 발견했는지 (DECISIONS.md 2026-12-03). 문구 내용과는 관계없다
create table if not exists easter_egg_events (
  id          bigserial primary key,
  member_id   int  not null references members(id) on delete cascade,
  egg         text not null,                 -- src/lib/starSpaceEasterEggs.ts의 EASTER_EGGS 키
  created_at  timestamptz not null default now()
);
create index if not exists easter_egg_events_member_idx on easter_egg_events (member_id);

-- 시상식 수상 목록. 관리자가 정리한 CSV를 npm run awards:import로 넣는다 (DECISIONS.md 2026-12-18).
-- 작성자는 담지 않는다: 시상식 화면은 로그인 없이 보이므로 누가 썼는지 알 수 있는 값을 두지 않는다.
create table if not exists ceremony_awards (
  id           serial primary key,
  member_id    int  not null references members(id) on delete cascade,
  award_title  text not null,
  reason       text not null,
  sort_order   int  not null default 0
);
create index if not exists ceremony_awards_member_idx on ceremony_awards (member_id);
-- 메인 상만 상장으로 띄우고 나머지는 상 이름만 보여준다 (DECISIONS.md 2026-12-18)
alter table ceremony_awards add column if not exists is_main boolean not null default true;
-- 상장에서 이유를 가운데 정렬할 줄 (사용자가 사람별로 고름, DECISIONS.md 2026-12-18)
alter table ceremony_awards add column if not exists reason_centered boolean not null default false;

-- 단일 행 설정
create table if not exists settings (
  id             int primary key default 1 check (id = 1),
  writing_open   boolean not null default false,
  deadline       timestamptz,
  current_round  int not null default 0
);

insert into settings (id) values (1) on conflict (id) do nothing;

-- Supabase Data API(anon·authenticated 역할)로는 아무것도 읽고 쓸 수 없게 한다.
-- 정책을 만들지 않으므로 API 요청은 모두 거부된다. 앱은 테이블 소유자(postgres)로 직접 접속해 RLS를 거치지 않는다.
-- entries에 작성자와 문구가 같이 있어 익명성을 지키려는 설정이다 (DECISIONS.md "배포 구성").
alter table groups      enable row level security;
alter table members     enable row level security;
alter table assignments enable row level security;
alter table entries     enable row level security;
alter table settings    enable row level security;
alter table easter_egg_events enable row level security;
alter table ceremony_awards enable row level security;

-- Supabase는 public 테이블에 anon·authenticated 권한을 자동으로 모두 준다.
-- TRUNCATE는 RLS로 막히지 않으므로 권한 자체를 회수한다. 로컬 Postgres에는 이 역할이 없어 건너뛴다.
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on groups, members, assignments, entries, settings, easter_egg_events, ceremony_awards from anon, authenticated;
    revoke all on all sequences in schema public from anon, authenticated;
  end if;
end $$;

-- 뒷풀이 주루마블 (DECISIONS.md 2026-12-18). 게임은 하나뿐이라 party_game은 한 줄(id = 1)
-- 조는 국이다. 국방부(군바리) 사람은 party_team_moves로 다른 국에 넣는다 (npm run party:team)
create table if not exists party_team_moves (
  member_id  int primary key references members(id) on delete cascade,
  group_id   int not null references groups(id) on delete cascade
);
-- 뒷풀이에 안 오는 사람: 조에서 빠져 주사위 차례에 뽑히지 않는다 (명단·시상식은 그대로)
create table if not exists party_excluded (
  member_id  int primary key references members(id) on delete cascade
);
create table if not exists party_game (
  id                 int primary key default 1 check (id = 1),
  status             text not null default 'idle' check (status in ('idle', 'playing', 'ended')),
  turn_no            int  not null default 0,
  -- 'pick': 관리자가 다음 사람을 뽑을 차례, 'roll': 뽑힌 사람이 던질 차례, 'done': 던진 결과를 보여주는 중
  phase              text not null default 'pick' check (phase in ('pick', 'roll', 'done')),
  round_left         int[] not null default '{}',   -- 쓰지 않음 (조 순서는 party_team.turn_order)
  current_group_id   int references groups(id) on delete set null,
  current_member_id  int references members(id) on delete set null,
  last_roll          int,
  last_event         jsonb,
  pot                int not null default 0,         -- 적립된 잔
  updated_at         timestamptz not null default now()
);
insert into party_game (id) values (1) on conflict (id) do nothing;
create table if not exists party_team (
  group_id      int primary key references groups(id) on delete cascade,
  position      int not null default 0,
  laps          int not null default 0,
  finished_rank int,
  turn_order    int   -- 새 게임 때 무작위로 정한 던지는 순서 (1부터)
);
alter table party_team add column if not exists turn_order int;
create table if not exists party_roll_log (
  id         serial primary key,
  turn_no    int not null,
  group_id   int not null references groups(id) on delete cascade,
  member_id  int not null references members(id) on delete cascade,
  roll       int not null check (roll between 1 and 6),
  created_at timestamptz not null default now()
);
