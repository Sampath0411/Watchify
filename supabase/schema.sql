-- Watchify schema. Run once in the Supabase SQL editor (Dashboard → SQL → New query).
-- Safe to re-run: every statement uses IF NOT EXISTS / CREATE OR REPLACE.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  name text not null default '',
  bio text not null default '' check (char_length(bio) <= 80),
  avatar_url text not null default '',
  is_private boolean not null default false,
  extended_timer boolean not null default false,
  timer_disabled boolean not null default false,
  theme text not null default 'dark' check (theme in ('dark', 'light')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_movies (
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null,
  status text not null check (status in ('watchlist', 'watched')),
  verified_at timestamptz,
  is_favorite boolean not null default false,
  favorite_rank integer,
  verified_by_quiz boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, tmdb_id)
);

create table if not exists public.questions (
  id text primary key,
  tmdb_id integer not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  options jsonb not null,
  correct_index integer not null,
  report_count integer not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.question_reports (
  question_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  reason text,
  created_at timestamptz not null default now(),
  primary key (question_id, user_id)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tmdb_id integer not null,
  question_ids text[] not null default '{}',
  score integer not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  challenger_id uuid references auth.users(id) on delete set null,
  tmdb_id integer not null,
  passed boolean not null,
  created_at timestamptz not null default now()
);

-- Existing databases created before the verification hardening need this column.
alter table public.user_movies
  add column if not exists verified_by_quiz boolean not null default false;

-- Onboarding genre preferences ({ genres: string[] }), asked right after sign-up.
alter table public.profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;

-- Photo uploads were removed: purge any stored upload images, keep only default DPs.
update public.profiles
  set avatar_url = ''
  where avatar_url like 'data:%';

create index if not exists user_movies_user_idx on public.user_movies(user_id);
create index if not exists quiz_attempts_user_idx on public.quiz_attempts(user_id, created_at desc);
create index if not exists challenges_owner_idx on public.challenges(owner_id, created_at desc);
create index if not exists questions_tmdb_idx on public.questions(tmdb_id);

-- Create a profile row when someone signs up. Usernames stay readable: sam, sam2, sam3.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  base text;
  candidate text;
  suffix integer := 0;
begin
  base := lower(regexp_replace(split_part(coalesce(new.email, 'movie'), '@', 1), '[^a-zA-Z0-9_]', '', 'g'));
  if base = '' then base := 'movie'; end if;

  candidate := left(base, 20);
  while exists (select 1 from public.profiles p where p.username = candidate) loop
    suffix := suffix + 1;
    candidate := left(base, 18) || suffix::text;
  end loop;

  insert into public.profiles (id, username, name, avatar_url)
  values (
    new.id,
    candidate,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'movie'), '@', 1)),
    upper(left(coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'movie'), '@', 1)), 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_movies enable row level security;
alter table public.questions enable row level security;
alter table public.question_reports enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.challenges enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select using (true);

drop policy if exists "profiles self write" on public.profiles;
create policy "profiles self write" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "questions readable" on public.questions;
create policy "questions readable" on public.questions for select using (is_hidden = false or auth.uid() is not null);

drop policy if exists "reports self insert" on public.question_reports;
create policy "reports self insert" on public.question_reports for insert with check (auth.uid() = user_id);

drop policy if exists "reports self read" on public.question_reports;
create policy "reports self read" on public.question_reports for select using (auth.uid() = user_id);

drop policy if exists "reports self update" on public.question_reports;
create policy "reports self update" on public.question_reports for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "lists readable when public or own" on public.user_movies;
create policy "lists readable when public or own" on public.user_movies for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = user_movies.user_id and p.is_private = false)
  );

drop policy if exists "lists self insert" on public.user_movies;
drop policy if exists "lists self update" on public.user_movies;
drop policy if exists "lists self delete" on public.user_movies;

-- A user may only create watchlist rows. "watched" is written by verify_movie after a pass.
create policy "lists self insert" on public.user_movies for insert
  with check (
    auth.uid() = user_id
    and status = 'watchlist'
    and verified_at is null
    and verified_by_quiz = false
  );

create policy "lists self update" on public.user_movies for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "lists self delete" on public.user_movies for delete
  using (auth.uid() = user_id);

drop policy if exists "attempts self" on public.quiz_attempts;
create policy "attempts self" on public.quiz_attempts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "challenges readable" on public.challenges;
create policy "challenges readable" on public.challenges for select
  using (auth.uid() = owner_id or auth.uid() = challenger_id);

drop policy if exists "challenges insert own" on public.challenges;
create policy "challenges insert own" on public.challenges for insert with check (auth.uid() = challenger_id);

-- Only the server can mark a film as verified. A passing quiz result calls this RPC.
create or replace function public.verify_movie(p_tmdb_id integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_movies (user_id, tmdb_id, status, verified_at, updated_at, verified_by_quiz)
  values (auth.uid(), p_tmdb_id, 'watched', now(), now(), true)
  on conflict (user_id, tmdb_id) do update
    set status = 'watched',
        verified_at = coalesce(public.user_movies.verified_at, now()),
        updated_at = now(),
        verified_by_quiz = true;
end;
$$;

revoke all on function public.verify_movie(integer) from public;
grant execute on function public.verify_movie(integer) to authenticated;

-- The browser can edit watchlist/favorites but not the verification columns.
create or replace function public.guard_verification()
returns trigger language plpgsql as $$
begin
  if current_user = 'authenticated' and (
    new.verified_at is distinct from old.verified_at
    or new.verified_by_quiz is distinct from old.verified_by_quiz
    or (new.status is distinct from old.status and new.status = 'watched' and new.verified_by_quiz = false)
  ) then
    raise exception 'verification fields are server-only';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_verification on public.user_movies;
create trigger guard_verification
  before update on public.user_movies
  for each row execute function public.guard_verification();

-- One-off cleanup for handles created by the old name_ab12 pattern.
-- Change the values, then run both lines. Run as the project owner, not the anon key.
-- update public.profiles set username = 'sampathlox' where username = 'sampathlox_5bdc';

-- The questions table holds correct_index. The app draws questions from code, so no
-- client ever needs to read it: keep the answers out of the publishable key's reach.
drop policy if exists "questions readable" on public.questions;
revoke select on public.questions from anon, authenticated;

-- ── Lockdown (do this once SUPABASE_SERVICE_ROLE_KEY is set in Vercel) ──────────
-- Right now any signed-in browser can call verify_movie from the console and award
-- itself a badge. These two lines close that, because the quiz route writes with the
-- service role instead of the visitor's session. Uncomment AFTER the env var is live,
-- otherwise nothing can write a verification.
--
-- revoke execute on function public.verify_movie(integer) from authenticated;
-- drop policy if exists "attempts self" on public.quiz_attempts;
-- create policy "attempts self read" on public.quiz_attempts for select using (auth.uid() = user_id);
-- create policy "attempts self delete" on public.quiz_attempts for delete using (auth.uid() = user_id);

-- Google sign-in: enable provider in Dashboard → Authentication → Providers → Google.-- Magic link: enable Email provider (it is on by default).
-- Add http://localhost:3000/auth/callback and your production URL to Authentication → URL Configuration → Redirect URLs.
