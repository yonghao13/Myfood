-- MyFood database schema (project brief section 7)
-- Run this once in the Supabase SQL editor (Project -> SQL Editor -> New query).

create table additives (
  id uuid primary key default gen_random_uuid(),
  canonical_name text not null,
  e_number text,
  category text not null,
  severity text not null check (severity in ('high', 'moderate', 'low')),
  summary text not null,
  review_status text not null default 'pending_review' check (review_status in ('verified', 'pending_review')),
  created_at timestamptz not null default now()
);

create table additive_aliases (
  id uuid primary key default gen_random_uuid(),
  additive_id uuid not null references additives (id) on delete cascade,
  alias text not null
);

create table additive_sources (
  id uuid primary key default gen_random_uuid(),
  additive_id uuid not null references additives (id) on delete cascade,
  source_name text not null, -- e.g. "IARC", "EFSA"
  source_url text not null,
  classification_text text not null, -- e.g. "IARC Group 2B"
  date_checked date not null
);

create table ai_resolutions (
  id uuid primary key default gen_random_uuid(),
  normalized_name text not null,
  result_json jsonb not null,
  model text not null,
  review_status text not null default 'pending_review' check (review_status in ('verified', 'pending_review')),
  created_at timestamptz not null default now()
);

create table score_config (
  version integer primary key,
  severity_deductions jsonb not null,
  band_thresholds jsonb not null
);

insert into score_config (version, severity_deductions, band_thresholds) values (
  1,
  '{"high": 30, "moderate": 15, "low": 5, "unverified": 0}',
  '{"good": 80, "caution": 50}'
);

create index additive_aliases_alias_idx on additive_aliases (alias);
create index additive_aliases_additive_id_idx on additive_aliases (additive_id);
create index additive_sources_additive_id_idx on additive_sources (additive_id);

-- Row Level Security: the app only ever reads, and only ever reads verified entries.
-- All writes (seeding, review, promotion to 'verified') happen from the Supabase dashboard
-- or SQL editor using your own account, never from the app itself.
alter table additives enable row level security;
alter table additive_aliases enable row level security;
alter table additive_sources enable row level security;
alter table score_config enable row level security;
alter table ai_resolutions enable row level security;

create policy "Public can read verified additives"
  on additives for select
  using (review_status = 'verified');

create policy "Public can read aliases of verified additives"
  on additive_aliases for select
  using (exists (
    select 1 from additives
    where additives.id = additive_aliases.additive_id
    and additives.review_status = 'verified'
  ));

create policy "Public can read sources of verified additives"
  on additive_sources for select
  using (exists (
    select 1 from additives
    where additives.id = additive_sources.additive_id
    and additives.review_status = 'verified'
  ));

create policy "Public can read score config"
  on score_config for select
  using (true);

-- No public policy on ai_resolutions: the app never reads or writes it directly.
-- It's populated by the Phase 6 Edge Function (using the service role key, which bypasses RLS)
-- and reviewed from the Supabase dashboard.
