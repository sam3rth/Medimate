-- Align schema columns and enum values with the application services.
-- Safe and idempotent to run after 202608040001..202608040003.

alter type public.alert_source_type add value if not exists 'SYMPTOM_SESSION';
alter type public.alert_source_type add value if not exists 'REPORT_ANALYSIS';

-- medical_reports
alter table public.medical_reports alter column file_name drop not null;
alter table public.medical_reports alter column storage_path drop not null;
alter table public.medical_reports add column if not exists filename text;
alter table public.medical_reports add column if not exists file_path text;
alter table public.medical_reports add column if not exists report_type text default 'OTHER';
alter table public.medical_reports add column if not exists uploaded_at timestamptz default now();
alter table public.medical_reports add column if not exists extraction_status text default 'PENDING';
alter table public.medical_reports add column if not exists analysis_status text default 'PENDING';

-- report_analyses
alter table public.report_analyses alter column severity drop not null;
alter table public.report_analyses add column if not exists overall_severity text;
alter table public.report_analyses add column if not exists requires_doctor_visit boolean default false;
alter table public.report_analyses add column if not exists analysis_model text;
alter table public.report_analyses add column if not exists analysis_completed_at timestamptz;

-- symptom_sessions
alter table public.symptom_sessions add column if not exists initial_symptom text;
alter table public.symptom_sessions add column if not exists session_status text default 'ACTIVE';
alter table public.symptom_sessions add column if not exists detected_severity text default 'PENDING';
alter table public.symptom_sessions add column if not exists severity_trigger text;
alter table public.symptom_sessions add column if not exists possible_conditions text[] default '{}';
alter table public.symptom_sessions add column if not exists recommended_actions text[] default '{}';
alter table public.symptom_sessions add column if not exists requires_immediate_medical_attention boolean default false;
alter table public.symptom_sessions add column if not exists started_at timestamptz default now();

-- symptom_messages
alter table public.symptom_messages alter column role drop not null;
alter table public.symptom_messages add column if not exists message_type text;
alter table public.symptom_messages add column if not exists model_used text;

-- severity_alerts
alter table public.severity_alerts alter column message drop not null;
alter table public.severity_alerts add column if not exists alert_message text;
alter table public.severity_alerts add column if not exists acknowledged_by_user boolean not null default false;

-- timeline_events
alter table public.timeline_events alter column title drop not null;
alter table public.timeline_events add column if not exists event_title text;
alter table public.timeline_events add column if not exists event_description text;
alter table public.timeline_events add column if not exists event_date timestamptz default now();
alter table public.timeline_events add column if not exists is_important boolean default false;
alter table public.timeline_events add column if not exists tags text[] default '{}';
alter table public.timeline_events add column if not exists session_id uuid references public.symptom_sessions(id) on delete set null;
alter table public.timeline_events add column if not exists report_id uuid references public.medical_reports(id) on delete set null;
