create extension if not exists pgcrypto with schema extensions;

create table public.research_surveys (
  id uuid primary key,
  instrument_version text not null check (instrument_version = '4.1'),
  stage text not null check (stage in ('T0', 'T1')),
  participant_id text not null,
  consent_confirmed boolean not null check (consent_confirmed),
  answers jsonb not null default '{}'::jsonb,
  payload_hash text not null,
  created_at timestamptz not null default now()
);

create index research_surveys_participant_stage_idx
  on public.research_surveys (participant_id, stage, created_at);

create table public.demo_interactions (
  submission_id uuid primary key references public.research_surveys(id) on delete cascade,
  participant_id text not null,
  state jsonb not null default '{}'::jsonb,
  completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.research_config (
  key text primary key,
  value text not null
);

insert into public.research_config (key, value)
values ('participant_hmac_secret', encode(extensions.gen_random_bytes(32), 'hex'));

alter table public.research_surveys enable row level security;
alter table public.demo_interactions enable row level security;
alter table public.research_config enable row level security;

revoke all on public.research_surveys from anon, authenticated;
revoke all on public.demo_interactions from anon, authenticated;
revoke all on public.research_config from anon, authenticated;

grant all on public.research_surveys to service_role;
grant all on public.demo_interactions to service_role;
grant all on public.research_config to service_role;
