-- ahmod — سكيما الحساب والمشاريع والاشتراك (v2 — مقفولة من ناحية السيرفر)
-- شغّله في SQL Editor. كل السطور idempotent: تقدر تشغّله أكتر من مرة بأمان.
--
-- القاعدة الأساسية: plan / used / plan_expires_at ملك السيرفر.
-- المتصفح يقدر يقرا حالته بس، ومش يقدر يكتب أي حاجة في البروفايل.
-- إنشاء المشاريع والتعديل عليها بيمر على دالة save_project (security definer)
-- اللي بتقفل صف البروفايل، فمش ممكن مشروعين متوازيين يعدّوا الحد.

-- ===================== المشاريع =====================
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
create policy "own projects delete" on public.projects for delete using (auth.uid() = user_id);

-- ===================== البروفايل =====================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  used int not null default 0,
  plan text not null default 'free',
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists plan_expires_at timestamptz;
alter table public.profiles add column if not exists paid_since timestamptz;

alter table public.profiles enable row level security;

drop policy if exists "own profile select" on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;

-- القراءة بس، ولسه RLS مقصورة على صفه
create policy "own profile select" on public.profiles for select using (auth.uid() = id);

-- مفيش كتابة من العميل خالص (ولا جدول كامل ولا أعمدة الفلوس)
revoke insert, update, delete on public.profiles from anon, authenticated;
revoke update (plan, used, plan_expires_at, paid_since) on public.profiles from anon, authenticated;
revoke insert (plan, used, plan_expires_at, paid_since) on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
revoke select on public.profiles from anon;

-- صف البروفايل بيتعمل من السيرفر أول ما الحساب يتعمل
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, used, plan) values (new.id, 0, 'free')
    on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- الحسابات اللي اتعملت قبل كده
insert into public.profiles (id, used, plan)
select u.id, 0, 'free' from auth.users u
on conflict (id) do nothing;

-- ===================== إعدادات السيرفر =====================
create table if not exists public.app_settings (
  key text primary key,
  value text,
  note text
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;

-- حد المشاريع في الخطة المجانية: فاضي = بلا حد (ده قرار أحمد الحالي).
-- لو حبيت ترجع حد، حدّد رقم هنا من غير ما تلمس التطبيق.
insert into public.app_settings (key, value, note)
values ('free_project_limit', '', 'فاضي = بلا حد')
on conflict (key) do nothing;

create or replace function public.free_project_limit()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select nullif(btrim(coalesce((select value from public.app_settings where key = 'free_project_limit'), '')), '')::int;
$$;

-- ===================== حالة الاشتراك (اللي بيقراه التطبيق) =====================
create or replace function public.my_access()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v record;
  v_limit int;
  v_active bool;
begin
  v_limit := public.free_project_limit();
  if auth.uid() is null then
    return jsonb_build_object('plan', 'free', 'expires_at', null, 'used', 0, 'limit', v_limit);
  end if;
  select plan, plan_expires_at, used into v from public.profiles where id = auth.uid();
  if not found then
    return jsonb_build_object('plan', 'free', 'expires_at', null, 'used', 0, 'limit', v_limit);
  end if;
  v_active := v.plan in ('paid', 'pro') and (v.plan_expires_at is null or v.plan_expires_at > now());
  return jsonb_build_object(
    'plan', case when v_active then 'paid' else 'free' end,
    'expires_at', v.plan_expires_at,
    'used', v.used,
    'limit', v_limit
  );
end;
$$;

-- ===================== حفظ المشروع + الحد =====================
create or replace function public.save_project(p_id text, p_name text, p_board jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_used int;
  v_plan text;
  v_exp timestamptz;
  v_limit int;
  v_count int;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth');
  end if;
  if p_id is null or btrim(p_id) = '' then
    return jsonb_build_object('ok', false, 'reason', 'bad_id');
  end if;

  -- قفل صف البروفايل: بيحوّل عمليات الإنشاء المتوازية لنفس المستخدم لصف واحد
  select used, plan, plan_expires_at into v_used, v_plan, v_exp
    from public.profiles where id = v_uid for update;
  if not found then
    insert into public.profiles (id, used, plan) values (v_uid, 0, 'free')
      on conflict (id) do nothing;
    select used, plan, plan_expires_at into v_used, v_plan, v_exp
      from public.profiles where id = v_uid for update;
  end if;

  -- مشروع موجود لنفس المستخدم = تعديل، مفيش حد عليه
  if exists (select 1 from public.projects where id = p_id and user_id = v_uid) then
    update public.projects
      set name = coalesce(nullif(btrim(coalesce(p_name, '')), ''), name),
          board = coalesce(p_board, board),
          updated_at = now()
      where id = p_id and user_id = v_uid;
    return jsonb_build_object('ok', true, 'created', false, 'used', v_used);
  end if;

  if exists (select 1 from public.projects where id = p_id) then
    return jsonb_build_object('ok', false, 'reason', 'id_taken');
  end if;

  -- الحد بيتطبق على المجاني بس، والاشتراك المنتهي بيتعامل معاملة المجاني
  v_limit := public.free_project_limit();
  if v_limit is not null and not (coalesce(v_plan, 'free') in ('paid', 'pro') and (v_exp is null or v_exp > now())) then
    select count(*) into v_count from public.projects where user_id = v_uid;
    if v_count >= v_limit then
      return jsonb_build_object('ok', false, 'reason', 'limit', 'limit', v_limit, 'used', v_count);
    end if;
  end if;

  insert into public.projects (id, user_id, name, board)
    values (p_id, v_uid, coalesce(nullif(btrim(coalesce(p_name, '')), ''), 'مشروع'), coalesce(p_board, '{}'::jsonb));
  update public.profiles set used = used + 1 where id = v_uid returning used into v_used;
  return jsonb_build_object('ok', true, 'created', true, 'used', v_used);
end;
$$;

-- ===================== أكواد الاشتراك =====================
create table if not exists public.codes (
  code text primary key,
  used_by uuid references auth.users(id) on delete set null,
  used_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);
-- علامات ثابتة، عشان الكود مايرجعش صالح لو حساب اللي استخدمه اتمسح
alter table public.codes add column if not exists used boolean not null default false;
alter table public.codes add column if not exists revoked boolean not null default false;

alter table public.codes enable row level security;
revoke all on public.codes from anon, authenticated;

-- الأكواد القديمة اللي استُخدمت قبل ما نضيف عمود used
update public.codes set used = true where used_by is not null and used = false;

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
  v_exp timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'auth');
  end if;
  if v_code = '' then
    return jsonb_build_object('ok', false, 'reason', 'empty');
  end if;

  -- مفعّل ولسه مجدّد: منستهلكش كود جديد
  select plan, plan_expires_at into v_plan, v_exp from public.profiles where id = v_uid;
  if v_plan in ('paid', 'pro') and (v_exp is null or v_exp > now()) then
    return jsonb_build_object('ok', true, 'already', true, 'plan', 'paid', 'expires_at', v_exp);
  end if;

  -- قفل صف الكود: استعمالين متوازيين لنفس الكود = واحد بس بيعدّي
  select * into v_row from public.codes where code = v_code for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  if v_row.revoked or v_row.used or v_row.used_by is not null then
    return jsonb_build_object('ok', false, 'reason', 'used');
  end if;

  update public.codes set used = true, used_by = v_uid, used_at = now() where code = v_code;

  insert into public.profiles (id, used, plan, plan_expires_at, paid_since)
    values (v_uid, 0, 'paid', now() + interval '1 month', now())
  on conflict (id) do update
    set plan = 'paid',
        plan_expires_at = now() + interval '1 month',
        paid_since = coalesce(public.profiles.paid_since, now());

  select plan_expires_at into v_exp from public.profiles where id = v_uid;
  return jsonb_build_object('ok', true, 'already', false, 'plan', 'paid', 'expires_at', v_exp);
end;
$$;

-- ===================== الصلاحيات النهائية =====================
grant usage on schema public to anon, authenticated;

-- المشاريع: قراءة وحذف لصاحبها بس. الإنشاء والتعديل من save_project.
grant select, delete on public.projects to authenticated;
revoke insert, update on public.projects from authenticated, anon;
revoke all on public.projects from anon;

-- الدوال
revoke all on function public.redeem_code(text) from public, anon;
revoke all on function public.save_project(text, text, jsonb) from public, anon;
revoke all on function public.my_access() from public, anon;
revoke all on function public.free_project_limit() from public, anon;
revoke all on function public.handle_new_user() from public, anon, authenticated;

grant execute on function public.redeem_code(text) to authenticated;
grant execute on function public.save_project(text, text, jsonb) to authenticated;
grant execute on function public.my_access() to authenticated;

-- ===================== صفحة الأدمن (أكواد الاشتراك) =====================
alter table public.profiles add column if not exists is_admin boolean not null default false;
revoke update (is_admin) on public.profiles from anon, authenticated;
revoke insert (is_admin) on public.profiles from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select p.is_admin from public.profiles p where p.id = auth.uid()), false);
$$;

-- الأكواد تتقرا من الأدمن بس
drop policy if exists "admin reads codes" on public.codes;
create policy "admin reads codes" on public.codes for select using (public.is_admin());
grant select on public.codes to authenticated;

create or replace function public.admin_codes(p_search text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_rows jsonb;
  v_q text := btrim(coalesce(p_search, ''));
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'reason', 'denied');
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
      'code', c.code,
      'status', case when c.revoked then 'revoked'
                     when c.used or c.used_by is not null then 'used'
                     else 'available' end,
      'used_at', c.used_at,
      'email', u.email,
      'note', c.note,
      'created_at', c.created_at
    ) order by c.created_at desc, c.code), '[]'::jsonb)
    into v_rows
    from public.codes c
    left join auth.users u on u.id = c.used_by
    where v_q = '' or c.code ilike '%' || v_q || '%' or coalesce(u.email, '') ilike '%' || v_q || '%';
  return jsonb_build_object('ok', true, 'codes', v_rows);
end;
$$;

create or replace function public.admin_new_code()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_alpha text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text;
  v_a text;
  v_b text;
  i int;
  v_try int := 0;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'reason', 'denied');
  end if;
  loop
    v_a := ''; v_b := '';
    for i in 1..4 loop
      v_a := v_a || substr(v_alpha, 1 + floor(random() * length(v_alpha))::int, 1);
      v_b := v_b || substr(v_alpha, 1 + floor(random() * length(v_alpha))::int, 1);
    end loop;
    v_code := 'AHM-' || v_a || '-' || v_b;
    exit when not exists (select 1 from public.codes where code = v_code);
    v_try := v_try + 1;
    if v_try > 60 then
      return jsonb_build_object('ok', false, 'reason', 'gen_failed');
    end if;
  end loop;
  insert into public.codes (code, note) values (v_code, 'من صفحة الأدمن');
  return jsonb_build_object('ok', true, 'code', v_code);
end;
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;  -- محتاجة للـ RLS policy على جدول الأكواد
revoke all on function public.admin_codes(text) from public, anon;
revoke all on function public.admin_new_code() from public, anon;
grant execute on function public.admin_codes(text) to authenticated;
grant execute on function public.admin_new_code() to authenticated;

-- ===================== تعطيل كود الاختبار اللي اتستخدم في التجربة الحقيقية =====================
update public.codes
  set used = true,
      used_at = coalesce(used_at, now()),
      note = coalesce(nullif(btrim(coalesce(note, '')), ''), '') || ' [كود اختبار — متوقف]'
  where code = 'AHM-3LQA-PP35';

-- ===================== عدّاد استخدام مجهول (من غير أي بيانات شخصية) =====================
create table if not exists public.usage_events (
  id bigserial primary key,
  kind text not null check (kind in ('open', 'device')),
  device text not null,
  bucket timestamptz not null default date_trunc('hour', now()),
  created_at timestamptz not null default now()
);
-- أقصى حاجة: حدث واحد لكل جهاز في الساعة (يمنع التضخيم بالريفريش)
create unique index if not exists usage_events_uniq on public.usage_events (kind, device, bucket);
alter table public.usage_events enable row level security;
revoke all on public.usage_events from anon, authenticated;

create or replace function public.track_usage(p_kind text, p_device text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_dev text := left(btrim(coalesce(p_device, '')), 40);
begin
  if p_kind not in ('open', 'device') then return; end if;
  if length(v_dev) < 8 then return; end if;
  insert into public.usage_events (kind, device) values (p_kind, v_dev)
    on conflict (kind, device, bucket) do nothing;
end;
$$;
revoke all on function public.track_usage(text, text) from public;
grant execute on function public.track_usage(text, text) to anon, authenticated;

-- الأرقام كلها بتتحسب من السيرفر: مش ممكن زائر يزوّرها
create or replace function public.admin_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v jsonb;
begin
  if not public.is_admin() then
    return jsonb_build_object('ok', false, 'reason', 'denied');
  end if;
  with spans as (
    select 'day'::text as k, (now() at time zone 'utc')::date as from_d
    union all select 'week', ((now() at time zone 'utc')::date - 6)
    union all select 'all', '1970-01-01'::date
  )
  select jsonb_object_agg(s.k, jsonb_build_object(
    'devices', (select count(distinct u.device) from public.usage_events u where u.kind = 'device' and u.created_at >= s.from_d),
    'opens', (select count(*) from public.usage_events u where u.kind = 'open' and u.created_at >= s.from_d),
    'accounts', (select count(*) from auth.users a where a.created_at >= s.from_d),
    'activations', (select count(*) from public.codes c where c.used_at is not null and c.used_at >= s.from_d)
  )) into v from spans s;
  return jsonb_build_object('ok', true, 'stats', v);
end;
$$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- ===================== لينك شير لكل مشروع =====================
create table if not exists public.shares (
  slug text primary key,
  board jsonb not null,
  project text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  views int not null default 0
);
alter table public.shares enable row level security;
-- مفيش أي وصول مباشر للجدول: الدالتين بس هما اللي بيلمسوه
revoke all on public.shares from anon, authenticated;

create or replace function public.new_slug()
returns text
language sql
volatile
as $$
  select string_agg(substr('abcdefghjkmnpqrstuvwxyz23456789',
    1 + floor(random() * length('abcdefghjkmnpqrstuvwxyz23456789'))::int, 1), '')
  from generate_series(1, 8);
$$;

create or replace function public.create_share(p_board jsonb, p_project text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slug text;
  v_try int := 0;
begin
  if p_board is null or jsonb_typeof(p_board) <> 'object' then
    return jsonb_build_object('ok', false, 'reason', 'bad_board');
  end if;
  if length(p_board::text) > 300000 then
    return jsonb_build_object('ok', false, 'reason', 'too_big');
  end if;
  loop
    v_slug := public.new_slug();
    exit when not exists (select 1 from public.shares where slug = v_slug);
    v_try := v_try + 1;
    if v_try > 20 then
      return jsonb_build_object('ok', false, 'reason', 'gen_failed');
    end if;
  end loop;
  insert into public.shares (slug, board, project, created_by)
    values (v_slug, p_board, left(coalesce(p_project, ''), 60), auth.uid());
  return jsonb_build_object('ok', true, 'slug', v_slug);
end;
$$;

-- بيرجّع الرسمة بس: مفيش إيميل ولا صاحب ولا مشاريع تانية
create or replace function public.get_share(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.shares%rowtype;
begin
  select * into r from public.shares where slug = lower(btrim(coalesce(p_slug, '')));
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  update public.shares set views = views + 1 where slug = r.slug;
  return jsonb_build_object('ok', true, 'project', r.project, 'board', r.board, 'created_at', r.created_at);
end;
$$;

revoke all on function public.create_share(jsonb, text) from public;
revoke all on function public.get_share(text) from public;
grant execute on function public.create_share(jsonb, text) to anon, authenticated;
grant execute on function public.get_share(text) to anon, authenticated;
