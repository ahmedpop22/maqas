-- ahmod — جداول الحساب والمشاريع على Supabase (شغّله مرة واحدة في SQL Editor)
-- الحساب: Email + Password من Supabase Auth. كل صف مربوط بصاحبه بـ RLS.

create table if not exists public.projects (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'مشروع',
  board jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_user_idx on public.projects (user_id, updated_at desc);

alter table public.projects enable row level security;

drop policy if exists "own projects select" on public.projects;
drop policy if exists "own projects insert" on public.projects;
drop policy if exists "own projects update" on public.projects;
drop policy if exists "own projects delete" on public.projects;

create policy "own projects select" on public.projects for select using (auth.uid() = user_id);
create policy "own projects insert" on public.projects for insert with check (auth.uid() = user_id);
create policy "own projects update" on public.projects for update using (auth.uid() = user_id);
create policy "own projects delete" on public.projects for delete using (auth.uid() = user_id);

-- عدّاد المشاريع (مش بيرجع لو اتمسح مشروع) + الخطة
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  used int not null default 0,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "own profile select" on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;

create policy "own profile select" on public.profiles for select using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id);

-- ============ أكواد الاشتراك ============
create table if not exists public.codes (
  code text primary key,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);

alter table public.codes enable row level security;
-- مفيش أي سياسة: محدش يقدر يقرا أو يعدّل الأكواد من المتصفح.
-- التحقق والتعلّم بيحصل جوّه الدالة اللي تحت (security definer).

create or replace function public.redeem_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_row public.codes%rowtype;
  v_plan text;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'reason', 'empty');
  end if;

  -- لو الحساب مفعّل خلاص، منستهلكش كود جديد
  select plan into v_plan from public.profiles where id = v_uid;
  if v_plan in ('paid', 'pro') then
    return jsonb_build_object('ok', true, 'already', true, 'plan', v_plan);
  end if;

  -- قفل الصف: لو اتحاول مرتين في نفس اللحظة، واحد بس هو اللي بيعدّي
  select * into v_row from public.codes where code = v_code for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_row.used_by is not null then
    return jsonb_build_object('ok', false, 'reason', 'used');
  end if;

  update public.codes set used_by = v_uid, used_at = now() where code = v_code;

  insert into public.profiles (id, used, plan) values (v_uid, 0, 'paid')
    on conflict (id) do update set plan = 'paid';

  return jsonb_build_object('ok', true, 'already', false, 'plan', 'paid');
end;
$$;

revoke all on function public.redeem_code(text) from public;
revoke all on function public.redeem_code(text) from anon;
grant execute on function public.redeem_code(text) to authenticated;

-- ============ صلاحيات صريحة (المشروع مقفول عليه Grant API access automatically) ============
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update on public.profiles to authenticated;

-- الأكواد: مفيش وصول مباشر خالص، الدالة بس هي اللي بتلمسها
revoke all on public.codes from anon, authenticated;
grant execute on function public.redeem_code(text) to authenticated;
revoke all on function public.redeem_code(text) from anon, public;

-- anon مالوش أي وصول للجداول
revoke all on public.projects from anon;
revoke all on public.profiles from anon;
