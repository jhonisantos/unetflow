-- =========================================
-- Unetflow Task MVP - Schema + RLS + RPC
-- Ordem IMPORTA: profiles antes de funções/policies
-- =========================================

-- Enums
do $$ begin
  create type public.user_role as enum ('COORDINATOR','SUPERVISOR');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.user_area as enum ('OPERACIONAL','INFRA');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_status as enum ('TODO','IN_PROGRESS','DONE');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_type as enum ('MEETING','TEAM_FOLLOWUP','FEEDBACK','KPI_ANALYSIS','TRAINING','ONBOARDING');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.check_input_type as enum ('BOOL','TEXT','NUMBER','RATING');
exception when duplicate_object then null; end $$;

-- Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text,
  role public.user_role not null,
  area public.user_area,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supervisor_must_have_area check (
    (role = 'COORDINATOR' and area is null) or (role = 'SUPERVISOR' and area is not null)
  )
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area public.user_area not null,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_memberships (
  team_id uuid not null references public.teams(id) on delete cascade,
  supervisor_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (team_id, supervisor_id)
);

create table if not exists public.checklist_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area public.user_area not null,
  task_type public.task_type not null,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.checklist_templates(id) on delete cascade,
  label text not null,
  input_type public.check_input_type not null,
  is_required boolean not null default false,
  sort_order int not null default 0
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  type public.task_type not null,
  status public.task_status not null default 'TODO',
  scheduled_at timestamptz not null,
  scheduled_end timestamptz,
  assigned_to uuid not null references public.profiles(id),
  created_by uuid not null references public.profiles(id),
  area public.user_area not null,
  team_id uuid references public.teams(id),
  title text not null,
  notes text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.task_time_entries (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds int,
  created_at timestamptz not null default now()
);

create unique index if not exists ux_open_timer_per_user
on public.task_time_entries(user_id)
where ended_at is null;

create table if not exists public.task_checklist_answers (
  task_id uuid not null references public.tasks(id) on delete cascade,
  item_id uuid not null references public.checklist_items(id) on delete cascade,
  value_bool boolean,
  value_text text,
  value_number numeric,
  answered_by uuid references public.profiles(id),
  answered_at timestamptz,
  primary key (task_id, item_id)
);

create index if not exists ix_tasks_assigned_status_sched
on public.tasks(assigned_to, status, scheduled_at desc);

create index if not exists ix_tasks_type_sched
on public.tasks(type, scheduled_at desc);

create index if not exists ix_time_entries_task_started
on public.task_time_entries(task_id, started_at desc);

create index if not exists ix_answers_task
on public.task_checklist_answers(task_id);

-- Triggers
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_profiles_touch on public.profiles;
create trigger trg_profiles_touch before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists trg_teams_touch on public.teams;
create trigger trg_teams_touch before update on public.teams
for each row execute function public.touch_updated_at();

drop trigger if exists trg_checklist_templates_touch on public.checklist_templates;
create trigger trg_checklist_templates_touch before update on public.checklist_templates
for each row execute function public.touch_updated_at();

drop trigger if exists trg_tasks_touch on public.tasks;
create trigger trg_tasks_touch before update on public.tasks
for each row execute function public.touch_updated_at();

-- Helper: is_coordinator (profiles já existe)
create or replace function public.is_coordinator(p_uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'role') = 'COORDINATOR',
    (current_setting('request.jwt.claims', true)::jsonb -> 'user_metadata' ->> 'role') = 'COORDINATOR',
    exists (
      select 1
      from public.profiles p
      where p.id = p_uid and p.role = 'COORDINATOR'
    )
  );
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.teams enable row level security;
alter table public.team_memberships enable row level security;
alter table public.checklist_templates enable row level security;
alter table public.checklist_items enable row level security;
alter table public.tasks enable row level security;
alter table public.task_time_entries enable row level security;
alter table public.task_checklist_answers enable row level security;

-- Policies
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
for select to authenticated
using ( id = auth.uid() or public.is_coordinator() );

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
for update to authenticated
using ( id = auth.uid() or public.is_coordinator() )
with check ( id = auth.uid() or public.is_coordinator() );

drop policy if exists teams_select on public.teams;
create policy teams_select on public.teams
for select to authenticated
using ( true );

drop policy if exists teams_write on public.teams;
create policy teams_write on public.teams
for all to authenticated
using ( public.is_coordinator() )
with check ( public.is_coordinator() );

drop policy if exists team_memberships_select on public.team_memberships;
create policy team_memberships_select on public.team_memberships
for select to authenticated
using ( public.is_coordinator() or supervisor_id = auth.uid() );

drop policy if exists team_memberships_write on public.team_memberships;
create policy team_memberships_write on public.team_memberships
for all to authenticated
using ( public.is_coordinator() )
with check ( public.is_coordinator() );

drop policy if exists checklist_templates_select on public.checklist_templates;
create policy checklist_templates_select on public.checklist_templates
for select to authenticated
using ( true );

drop policy if exists checklist_templates_write on public.checklist_templates;
create policy checklist_templates_write on public.checklist_templates
for all to authenticated
using ( public.is_coordinator() )
with check ( public.is_coordinator() );

drop policy if exists checklist_items_select on public.checklist_items;
create policy checklist_items_select on public.checklist_items
for select to authenticated
using ( true );

drop policy if exists checklist_items_write on public.checklist_items;
create policy checklist_items_write on public.checklist_items
for all to authenticated
using ( public.is_coordinator() )
with check ( public.is_coordinator() );

drop policy if exists tasks_select on public.tasks;
create policy tasks_select on public.tasks
for select to authenticated
using ( public.is_coordinator() or assigned_to = auth.uid() );

drop policy if exists tasks_insert on public.tasks;
create policy tasks_insert on public.tasks
for insert to authenticated
with check ( public.is_coordinator() or assigned_to = auth.uid() );

drop policy if exists tasks_update on public.tasks;
create policy tasks_update on public.tasks
for update to authenticated
using ( public.is_coordinator() or assigned_to = auth.uid() )
with check ( public.is_coordinator() or assigned_to = auth.uid() );

drop policy if exists tasks_delete on public.tasks;
create policy tasks_delete on public.tasks
for delete to authenticated
using ( public.is_coordinator() or assigned_to = auth.uid() );

drop policy if exists time_entries_select on public.task_time_entries;
create policy time_entries_select on public.task_time_entries
for select to authenticated
using ( public.is_coordinator() or user_id = auth.uid() );

drop policy if exists time_entries_insert on public.task_time_entries;
create policy time_entries_insert on public.task_time_entries
for insert to authenticated
with check ( user_id = auth.uid() or public.is_coordinator() );

drop policy if exists time_entries_update on public.task_time_entries;
create policy time_entries_update on public.task_time_entries
for update to authenticated
using ( user_id = auth.uid() or public.is_coordinator() )
with check ( user_id = auth.uid() or public.is_coordinator() );

drop policy if exists answers_select on public.task_checklist_answers;
create policy answers_select on public.task_checklist_answers
for select to authenticated
using (
  public.is_coordinator()
  or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = auth.uid())
);

drop policy if exists answers_write on public.task_checklist_answers;
create policy answers_write on public.task_checklist_answers
for all to authenticated
using (
  public.is_coordinator()
  or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = auth.uid())
)
with check (
  public.is_coordinator()
  or exists (select 1 from public.tasks t where t.id = task_id and t.assigned_to = auth.uid())
);

-- RPC Dashboard
create or replace function public.rpc_dashboard_metrics(
  p_user_id uuid,
  p_from timestamptz,
  p_to timestamptz
)
returns table (
  total_done int,
  total_pending int,
  total_todo int,
  total_in_progress int,
  avg_seconds_by_type jsonb
)
language plpgsql
stable
as $$
declare
  effective_user uuid;
begin
  if not public.is_coordinator() then
    effective_user := auth.uid();
  else
    effective_user := p_user_id; -- null = geral
  end if;

  return query
  with filtered_tasks as (
    select *
    from public.tasks t
    where t.scheduled_at between p_from and p_to
      and (effective_user is null or t.assigned_to = effective_user)
  ),
  task_durations as (
    select
      t.id,
      t.type,
      coalesce(sum(e.duration_seconds), 0)::numeric as seconds
    from filtered_tasks t
    left join public.task_time_entries e
      on e.task_id = t.id and e.duration_seconds is not null
    group by t.id, t.type
  )
  select
    coalesce((select count(*) from filtered_tasks where status='DONE'),0)::int,
    coalesce((select count(*) from filtered_tasks where status in ('TODO','IN_PROGRESS')),0)::int,
    coalesce((select count(*) from filtered_tasks where status='TODO'),0)::int,
    coalesce((select count(*) from filtered_tasks where status='IN_PROGRESS'),0)::int,
    jsonb_build_object(
      'MEETING',       coalesce((select avg(seconds) from task_durations where type='MEETING'),0),
      'TEAM_FOLLOWUP', coalesce((select avg(seconds) from task_durations where type='TEAM_FOLLOWUP'),0),
      'FEEDBACK',      coalesce((select avg(seconds) from task_durations where type='FEEDBACK'),0),
      'KPI_ANALYSIS',  coalesce((select avg(seconds) from task_durations where type='KPI_ANALYSIS'),0),
      'TRAINING',      coalesce((select avg(seconds) from task_durations where type='TRAINING'),0),
      'ONBOARDING',    coalesce((select avg(seconds) from task_durations where type='ONBOARDING'),0)
    );
end;
$$;
