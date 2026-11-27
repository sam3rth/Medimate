-- Repair migration for projects where the initial schema was only partially applied.
-- Safe to run after the user_ai_credentials migration.

do $$ begin create type public.medimate_severity as enum ('LOW', 'MODERATE', 'HIGH', 'EMERGENCY'); exception when duplicate_object then null; end $$;
do $$ begin create type public.alert_source_type as enum ('SYMPTOM', 'REPORT', 'MANUAL'); exception when duplicate_object then null; end $$;
do $$ begin create type public.symptom_message_role as enum ('USER', 'ASSISTANT'); exception when duplicate_object then null; end $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$ begin new.updated_at = now(); return new; end; $$;

create table if not exists public.symptom_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  highest_severity public.medimate_severity not null default 'LOW',
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.symptom_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.symptom_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.symptom_message_role not null,
  content text not null,
  severity public.medimate_severity,
  requires_immediate boolean,
  triggered_by_rule text,
  created_at timestamptz not null default now()
);

create table if not exists public.severity_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  alert_severity public.medimate_severity not null check (alert_severity in ('HIGH', 'EMERGENCY')),
  message text not null,
  triggered_by_rule text,
  triggered_by_ai_assessment boolean not null default false,
  source_type public.alert_source_type not null,
  source_id uuid,
  acknowledged boolean not null default false,
  acknowledged_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.timeline_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  title text not null,
  description text,
  source_type public.alert_source_type,
  source_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists symptom_sessions_user_id_created_at_idx on public.symptom_sessions(user_id, created_at desc);
create index if not exists symptom_messages_session_id_created_at_idx on public.symptom_messages(session_id, created_at);
create index if not exists severity_alerts_user_id_created_at_idx on public.severity_alerts(user_id, created_at desc);
create index if not exists timeline_events_user_id_created_at_idx on public.timeline_events(user_id, created_at desc);

drop trigger if exists symptom_sessions_set_updated_at on public.symptom_sessions;
create trigger symptom_sessions_set_updated_at before update on public.symptom_sessions for each row execute procedure public.set_updated_at();

alter table public.symptom_sessions enable row level security;
alter table public.symptom_messages enable row level security;
alter table public.severity_alerts enable row level security;
alter table public.timeline_events enable row level security;

drop policy if exists "Users manage their own symptom sessions" on public.symptom_sessions;
create policy "Users manage their own symptom sessions" on public.symptom_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own symptom messages" on public.symptom_messages;
create policy "Users manage their own symptom messages" on public.symptom_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own alerts" on public.severity_alerts;
create policy "Users manage their own alerts" on public.severity_alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own timeline events" on public.timeline_events;
create policy "Users manage their own timeline events" on public.timeline_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
