-- Phase 6 addition: per-device rate limiting for the AI fallback.
-- Run this once in the Supabase SQL editor (schema.sql/seed.sql already ran in Phase 4).

alter table ai_resolutions add column if not exists device_id text;

create index if not exists ai_resolutions_device_id_created_at_idx
  on ai_resolutions (device_id, created_at);

create index if not exists ai_resolutions_created_at_idx
  on ai_resolutions (created_at);

create index if not exists ai_resolutions_normalized_name_idx
  on ai_resolutions (normalized_name);
