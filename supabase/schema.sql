-- 无畏 Academy MVP：Supabase/PostgreSQL 数据结构
-- 在 Supabase SQL Editor 中执行。生产使用前请由开发人员复核 RLS 与业务约束。
create extension if not exists pgcrypto;

create type public.user_role as enum ('student','instructor','operator','admin');
create type public.course_status as enum ('draft','published','archived');
create type public.order_status as enum ('pending','paid','refunded','failed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  role public.user_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text not null default '',
  description text not null default '',
  category text not null,
  level text not null default '零基础',
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'EUR',
  cover_url text,
  status public.course_status not null default 'draft',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_instructors (
  course_id uuid references public.courses(id) on delete cascade,
  instructor_id uuid references public.profiles(id) on delete cascade,
  revenue_share numeric(5,2) not null default 0 check (revenue_share between 0 and 100),
  primary key (course_id, instructor_id)
);

create table public.sections (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position integer not null default 0
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.sections(id) on delete cascade,
  title text not null,
  body_markdown text not null default '',
  stream_uid text,
  duration_seconds integer not null default 0,
  is_preview boolean not null default false,
  position integer not null default 0
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  course_id uuid not null references public.courses(id),
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  amount_cents integer not null,
  currency text not null default 'EUR',
  status public.order_status not null default 'pending',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create table public.enrollments (
  user_id uuid references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  order_id uuid references public.orders(id),
  enrolled_at timestamptz not null default now(),
  expires_at timestamptz,
  primary key (user_id, course_id)
);

create table public.lesson_progress (
  user_id uuid references public.profiles(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  watched_seconds integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id),
  course_id uuid not null references public.courses(id),
  verification_code text unique not null default encode(gen_random_bytes(10), 'hex'),
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  seat_limit integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text not null default 'learner',
  primary key (organization_id, user_id)
);

create table public.discussions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  author_id uuid not null references public.profiles(id),
  title text not null,
  body text not null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 自动创建 profile
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name)
  values(new.id, coalesce(new.raw_user_meta_data->>'display_name',''));
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- RLS
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.sections enable row level security;
alter table public.lessons enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.certificates enable row level security;
alter table public.discussions enable row level security;

create policy "public can read published courses" on public.courses
for select using (status = 'published');
create policy "user reads own profile" on public.profiles
for select using (auth.uid() = id);
create policy "user updates own profile" on public.profiles
for update using (auth.uid() = id);
create policy "user reads own orders" on public.orders
for select using (auth.uid() = user_id);
create policy "user reads own enrollments" on public.enrollments
for select using (auth.uid() = user_id);
create policy "user reads own progress" on public.lesson_progress
for select using (auth.uid() = user_id);
create policy "user writes own progress" on public.lesson_progress
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user reads own certificates" on public.certificates
for select using (auth.uid() = user_id);
create policy "enrolled users read sections" on public.sections
for select using (exists(select 1 from public.courses c where c.id=course_id and c.status='published'));
create policy "published lessons metadata readable" on public.lessons
for select using (exists(select 1 from public.sections s join public.courses c on c.id=s.course_id where s.id=section_id and c.status='published'));
create policy "authenticated users create discussions" on public.discussions
for insert to authenticated with check (auth.uid()=author_id);
create policy "visible discussions readable" on public.discussions
for select using (not is_hidden);

-- 注意：管理员写入课程、订单和报名记录应通过使用 service role 的可信 Worker 完成，
-- 不要把 SUPABASE_SERVICE_ROLE_KEY 暴露到浏览器。
