-- Encrypted BYOK credentials. No client-side policy is intentionally granted.
create table public.user_ai_credentials (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gemini_api_key_encrypted text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_ai_credentials enable row level security;
create trigger user_ai_credentials_set_updated_at before update on public.user_ai_credentials for each row execute procedure public.set_updated_at();
