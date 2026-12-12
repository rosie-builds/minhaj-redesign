-- ============================================================
-- مِنهاج / Minhaj — Supabase schema
-- Run this in the Supabase SQL editor (or `supabase db push`).
-- Then run supabase/seed.sql for demo data.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- enums ----------
do $$ begin
  create type course_level as enum ('beginner', 'intermediate', 'advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type lesson_type as enum ('video', 'pdf');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method as enum ('vodafone', 'fawry');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'paid', 'failed', 'expired');
exception when duplicate_object then null; end $$;

-- ---------- people ----------
-- One row per authenticated user (auth.users), created by the trigger below.
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  email       text not null default '',
  phone       text,
  role        text not null default 'student' check (role in ('student', 'admin')),
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

-- ---------- catalogue ----------
create table if not exists public.categories (
  id    text primary key,
  name_ar text not null,
  name_en text not null,
  hue   int not null default 248
);

create table if not exists public.courses (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title_ar     text not null,
  title_en     text not null,
  summary_ar   text not null default '',
  summary_en   text not null default '',
  description_ar text not null default '',
  description_en text not null default '',
  category_id  text references public.categories (id) on delete set null,
  level        course_level not null default 'beginner',
  price        numeric(10, 2) not null default 0 check (price >= 0),
  currency     text not null default 'EGP',
  instructor_ar text not null default '',
  instructor_en text not null default '',
  accent       text not null default '#3a2bf0',
  glyph        text not null default 'NC',
  published    boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists courses_published_idx on public.courses (published, created_at desc);
create index if not exists courses_category_idx on public.courses (category_id);

create table if not exists public.lessons (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  position    int not null default 1,
  title_ar    text not null,
  title_en    text not null,
  type        lesson_type not null default 'video',
  -- absolute URL, or a Supabase Storage public URL after an upload
  source_url  text not null,
  duration_min int not null default 0 check (duration_min >= 0),
  free_preview boolean not null default false,
  summary_ar  text not null default '',
  summary_en  text not null default '',
  created_at  timestamptz not null default now(),
  unique (course_id, position) deferrable initially deferred
);

create index if not exists lessons_course_idx on public.lessons (course_id, position);

-- ---------- money ----------
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  course_id   uuid not null references public.courses (id) on delete restrict,
  amount      numeric(10, 2) not null check (amount >= 0),
  method      payment_method not null,
  status      payment_status not null default 'pending',
  -- provider reference the student pays with (Fawry 8-digit code, Vodafone tx id)
  reference   text not null,
  provider_payload jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  paid_at     timestamptz
);

create index if not exists payments_student_idx on public.payments (student_id, created_at desc);
create index if not exists payments_status_idx on public.payments (status, created_at desc);
create unique index if not exists payments_reference_idx on public.payments (method, reference);

-- ---------- learning ----------
create table if not exists public.enrollments (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  course_id  uuid not null references public.courses (id) on delete cascade,
  payment_id uuid references public.payments (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create index if not exists enrollments_course_idx on public.enrollments (course_id);

create table if not exists public.lesson_progress (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.profiles (id) on delete cascade,
  course_id    uuid not null references public.courses (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);

create index if not exists progress_student_course_idx on public.lesson_progress (student_id, course_id);

-- ---------- progress view (what the admin dashboard reads) ----------
create or replace view public.course_progress as
select
  e.student_id,
  e.course_id,
  count(l.id)                                        as total_lessons,
  count(p.id)                                        as completed_lessons,
  case when count(l.id) = 0 then 0
       else round(count(p.id)::numeric * 100 / count(l.id)) end as percent
from public.enrollments e
left join public.lessons l on l.course_id = e.course_id
left join public.lesson_progress p
       on p.student_id = e.student_id and p.lesson_id = l.id
group by e.student_id, e.course_id;

-- ---------- paid enrolment helper ----------
-- Called by the payment webhook (server side) once the provider confirms.
create or replace function public.confirm_payment(p_payment_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_payment public.payments;
begin
  update public.payments
     set status = 'paid', paid_at = now()
   where id = p_payment_id and status = 'pending'
  returning * into v_payment;

  if v_payment.id is null then
    return;
  end if;

  insert into public.enrollments (student_id, course_id, payment_id)
  values (v_payment.student_id, v_payment.course_id, v_payment.id)
  on conflict (student_id, course_id) do nothing;
end;
$$;

-- ---------- row level security ----------
alter table public.profiles        enable row level security;
alter table public.categories      enable row level security;
alter table public.courses         enable row level security;
alter table public.lessons         enable row level security;
alter table public.payments        enable row level security;
alter table public.enrollments     enable row level security;
alter table public.lesson_progress enable row level security;

-- profiles: you see and edit yourself; admins see everyone
drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles
  for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- categories: public read, admin write
drop policy if exists categories_read on public.categories;
create policy categories_read on public.categories for select using (true);
drop policy if exists categories_admin on public.categories;
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

-- courses: published ones are public, admins manage all
drop policy if exists courses_read on public.courses;
create policy courses_read on public.courses
  for select using (published or public.is_admin());
drop policy if exists courses_admin on public.courses;
create policy courses_admin on public.courses for all using (public.is_admin()) with check (public.is_admin());

-- lessons: free previews and enrolled courses are readable
drop policy if exists lessons_read on public.lessons;
create policy lessons_read on public.lessons
  for select using (
    public.is_admin()
    or free_preview
    or exists (
      select 1 from public.enrollments e
      where e.course_id = lessons.course_id and e.student_id = auth.uid()
    )
  );
drop policy if exists lessons_admin on public.lessons;
create policy lessons_admin on public.lessons for all using (public.is_admin()) with check (public.is_admin());

-- payments: a student sees and creates their own; only the server confirms status
drop policy if exists payments_own on public.payments;
create policy payments_own on public.payments
  for select using (student_id = auth.uid() or public.is_admin());
drop policy if exists payments_insert_own on public.payments;
create policy payments_insert_own on public.payments
  for insert with check (student_id = auth.uid());

-- enrollments: read your own, admins read all; writes come from confirm_payment
drop policy if exists enrollments_read on public.enrollments;
create policy enrollments_read on public.enrollments
  for select using (student_id = auth.uid() or public.is_admin());

-- progress: read/write your own, admins read all
drop policy if exists progress_own on public.lesson_progress;
create policy progress_own on public.lesson_progress
  for select using (student_id = auth.uid() or public.is_admin());
drop policy if exists progress_insert_own on public.lesson_progress;
create policy progress_insert_own on public.lesson_progress
  for insert with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.enrollments e
      where e.course_id = lesson_progress.course_id and e.student_id = auth.uid()
    )
  );
drop policy if exists progress_delete_own on public.lesson_progress;
create policy progress_delete_own on public.lesson_progress
  for delete using (student_id = auth.uid());

-- ---------- storage bucket for lesson media ----------
insert into storage.buckets (id, name, public)
values ('lesson-media', 'lesson-media', true)
on conflict (id) do nothing;
