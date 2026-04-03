-- ============================================================
-- Upward — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- ── 1. daily_logs ─────────────────────────────────────────────
-- One row per user per day. Tracks the 4 daily blocks.

create table if not exists public.daily_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  date        date not null,
  body        boolean not null default false,
  movement    boolean not null default false,
  mind        boolean not null default false,
  progress    boolean not null default false,
  created_at  timestamptz not null default now(),

  -- Enforce one row per user per day
  unique (user_id, date)
);

-- Row-Level Security: users can only see & edit their own rows
alter table public.daily_logs enable row level security;

create policy "Users manage their own daily_logs"
  on public.daily_logs
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- ── 2. thoughts ───────────────────────────────────────────────
-- CBT thought log entries. Multiple per day allowed.

create table if not exists public.thoughts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  date             date not null,
  situation        text not null,
  thought          text not null,
  emotion          integer not null check (emotion >= 0 and emotion <= 100),
  distortion       text not null,
  balanced_thought text not null,
  action           text not null,
  created_at       timestamptz not null default now()
);

-- Row-Level Security
alter table public.thoughts enable row level security;

create policy "Users manage their own thoughts"
  on public.thoughts
  for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);


-- ── 3. Indexes for common query patterns ──────────────────────

create index if not exists daily_logs_user_date_idx
  on public.daily_logs (user_id, date desc);

create index if not exists thoughts_user_date_idx
  on public.thoughts (user_id, date desc);
