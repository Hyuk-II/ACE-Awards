-- ACE 상장 수집 시스템 스키마 (PostgreSQL 14+ / Supabase)

create table if not exists groups (
  id          serial primary key,
  name        text not null unique,          -- 국 이름 (회장단 포함)
  k           int  not null default 2 check (k between 1 and 3),
  sort_order  int  not null default 0
);

create table if not exists members (
  id                serial primary key,
  name              text not null unique,    -- 로그인 ID. 동명이인은 구분자를 붙여 등록 (RISKS.md)
  group_id          int  not null references groups(id),
  password_hash     text not null,
  password_changed  boolean not null default false,
  last_seen_at      timestamptz,
  is_admin          boolean not null default false
);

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

-- 단일 행 설정
create table if not exists settings (
  id             int primary key default 1 check (id = 1),
  writing_open   boolean not null default false,
  deadline       timestamptz,
  current_round  int not null default 0
);

insert into settings (id) values (1) on conflict (id) do nothing;
