-- 心轨数据库初始化脚本（Supabase PostgreSQL）
-- 在 Supabase 控制台的 SQL Editor 中执行

create extension if not exists "pgcrypto";

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  type text not null check (type in ('free', 'question')),
  content text not null default '',
  images jsonb not null default '[]'::jsonb,
  stickers jsonb not null default '[]'::jsonb,
  question_id text,
  category text,
  mood text,
  created_at bigint not null default (extract(epoch from now()) * 1000)::bigint,
  updated_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

create index if not exists idx_diary_entries_user_date
  on public.diary_entries(user_id, date);

create index if not exists idx_diary_entries_user_updated
  on public.diary_entries(user_id, updated_at desc);

alter table public.diary_entries enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'diary_entries'
      and policyname = '用户仅可读取自己的日记'
  ) then
    create policy "用户仅可读取自己的日记"
      on public.diary_entries
      for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'diary_entries'
      and policyname = '用户仅可新增自己的日记'
  ) then
    create policy "用户仅可新增自己的日记"
      on public.diary_entries
      for insert
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'diary_entries'
      and policyname = '用户仅可更新自己的日记'
  ) then
    create policy "用户仅可更新自己的日记"
      on public.diary_entries
      for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'diary_entries'
      and policyname = '用户仅可删除自己的日记'
  ) then
    create policy "用户仅可删除自己的日记"
      on public.diary_entries
      for delete
      using (auth.uid() = user_id);
  end if;
end $$;
