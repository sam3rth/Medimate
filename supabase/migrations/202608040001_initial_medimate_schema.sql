-- Medimate initial database schema
-- Run this migration in the Supabase SQL Editor before using the application.

create extension if not exists "pgcrypto";

create type public.medimate_severity as enum ('LOW', 'MODERATE', 'HIGH', 'EMERGENCY');
create type public.report_status as enum ('UPLOADED', 'EXTRACTING', 'ANALYZING', 'COMPLETED', 'FAILED');
create type public.alert_source_type as enum ('SYMPTOM', 'REPORT', 'MANUAL');
create type public.symptom_message_role as enum ('USER', 'ASSISTANT');

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  age integer check (age between 0 and 130),
  gender text check (gender in ('female', 'male', 'other', 'prefer_not_to_say')),
  blood_group text,
  weight_kg numeric(5, 2) check (weight_kg > 0 and weight_kg < 1000),
  height_cm numeric(5, 2) check (height_cm > 0 and height_cm < 300),
  emergency_contact_name text,
  emergency_contact_phone text,
  profile_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medication_name text not null,
  dosage text,
  frequency text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.allergies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  allergen text not null,
  severity text not null check (severity in ('mild', 'moderate', 'severe')),
  reaction text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chronic_conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  condition_name text not null,
  diagnosed_at date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.medical_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('application/pdf', 'image/jpeg', 'image/png')),
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  status public.report_status not null default 'UPLOADED',
  extraction_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.report_analyses (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null unique references public.medical_reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  summary text not null,
  normal_findings jsonb not null default '[]'::jsonb,
  abnormal_findings jsonb not null default '[]'::jsonb,
  severity public.medimate_severity not null,
  recommendation text not null,
  safety_validated boolean not null default false,
  triggered_by_rule text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.symptom_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  highest_severity public.medimate_severity not null default 'LOW',
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.symptom_messages (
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

create table public.severity_alerts (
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

create table public.timeline_events (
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

create table public.ai_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  feature text not null,
  model text,
  outcome text not null,
  severity public.medimate_severity,
  created_at timestamptz not null default now()
);

create index medications_user_id_idx on public.medications(user_id);
create index allergies_user_id_idx on public.allergies(user_id);
create index chronic_conditions_user_id_idx on public.chronic_conditions(user_id);
create index medical_reports_user_id_created_at_idx on public.medical_reports(user_id, created_at desc);
create index symptom_sessions_user_id_created_at_idx on public.symptom_sessions(user_id, created_at desc);
create index symptom_messages_session_id_created_at_idx on public.symptom_messages(session_id, created_at);
create index severity_alerts_user_id_created_at_idx on public.severity_alerts(user_id, created_at desc);
create index timeline_events_user_id_created_at_idx on public.timeline_events(user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger medications_set_updated_at before update on public.medications for each row execute procedure public.set_updated_at();
create trigger allergies_set_updated_at before update on public.allergies for each row execute procedure public.set_updated_at();
create trigger chronic_conditions_set_updated_at before update on public.chronic_conditions for each row execute procedure public.set_updated_at();
create trigger medical_reports_set_updated_at before update on public.medical_reports for each row execute procedure public.set_updated_at();
create trigger report_analyses_set_updated_at before update on public.report_analyses for each row execute procedure public.set_updated_at();
create trigger symptom_sessions_set_updated_at before update on public.symptom_sessions for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.medications enable row level security;
alter table public.allergies enable row level security;
alter table public.chronic_conditions enable row level security;
alter table public.medical_reports enable row level security;
alter table public.report_analyses enable row level security;
alter table public.symptom_sessions enable row level security;
alter table public.symptom_messages enable row level security;
alter table public.severity_alerts enable row level security;
alter table public.timeline_events enable row level security;
alter table public.ai_logs enable row level security;

create policy "Users manage their own profiles" on public.profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own medications" on public.medications for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own allergies" on public.allergies for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own chronic conditions" on public.chronic_conditions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own reports" on public.medical_reports for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view their own report analyses" on public.report_analyses for select using (auth.uid() = user_id);
create policy "Users manage their own symptom sessions" on public.symptom_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own symptom messages" on public.symptom_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own alerts" on public.severity_alerts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage their own timeline events" on public.timeline_events for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view their own AI logs" on public.ai_logs for select using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('medical-reports', 'medical-reports', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Users upload their own medical reports" on storage.objects for insert to authenticated
with check (bucket_id = 'medical-reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users view their own medical reports" on storage.objects for select to authenticated
using (bucket_id = 'medical-reports' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Users delete their own medical reports" on storage.objects for delete to authenticated
using (bucket_id = 'medical-reports' and (storage.foldername(name))[1] = auth.uid()::text);
