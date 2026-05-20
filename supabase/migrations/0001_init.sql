-- ════════════════════════════════════════════════════════════════
--  EcoAudit — schema init
-- ════════════════════════════════════════════════════════════════
--
-- Why each table exists, briefly:
--   institutions      — universities/campuses (geofence-bounded)
--   profiles          — public-facing user data, 1:1 with auth.users
--   events            — sustainability/social activities at an institution
--   event_sessions    — one row per participant per event (the "ground truth")
--   evidence_blobs    — files (photo/video/sig) bound to a session, hashed
--   qr_handshakes     — peer-to-peer verification between two participants
--   waste_manifests   — a tracked unit of waste moving through the chain
--   waste_handoffs    — every transfer (hostel→transport→recycler) row
--   audit_log         — append-only event stream; the BRSR/NIRF export source
--
-- Everything keyed on uuid; timestamps are timestamptz; row updates set
-- updated_at via the helper trigger at the bottom of this file.
-- ════════════════════════════════════════════════════════════════

create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_trgm";    -- fuzzy search on event titles

-- ── helpers ─────────────────────────────────────────────────────
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at := now();
  return new;
end;
$$ language plpgsql;

-- ── institutions ────────────────────────────────────────────────
create table institutions (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  short_name      text not null,
  -- GeoJSON polygon; we evaluate geofencing in the client for now
  -- to keep this migration extension-free. PostGIS upgrade later.
  geofence        jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index institutions_short_name_idx on institutions (short_name);
create trigger institutions_updated before update on institutions
  for each row execute function set_updated_at();

-- ── profiles (auth.users 1:1) ───────────────────────────────────
create type user_role as enum (
  'student',
  'coordinator',
  'auditor',
  'hostel_staff',     -- not used in Phase 0, reserved for Phase 3
  'transporter',
  'recycler'
);

create table profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  institution_id  uuid references institutions(id) on delete set null,
  role            user_role not null default 'student',
  full_name       text,
  verified        boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index profiles_institution_idx on profiles (institution_id);
create trigger profiles_updated before update on profiles
  for each row execute function set_updated_at();

-- Auto-create a profile row when a new auth user signs up.
-- Default role = student; coordinators upgrade their team via the
-- admin tools (out of scope for Phase 0).
create or replace function handle_new_user() returns trigger as $$
begin
  insert into profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ── events ──────────────────────────────────────────────────────
create type event_status as enum ('draft', 'published', 'closed');

create table events (
  id              uuid primary key default gen_random_uuid(),
  institution_id  uuid not null references institutions(id) on delete cascade,
  title           text not null,
  kind            text not null,                 -- sustainability/social/waste/...
  description     text,
  start_at        timestamptz not null,
  end_at          timestamptz not null,
  geofence        jsonb,                          -- GeoJSON polygon; overrides institution
  created_by      uuid references profiles(id),
  status          event_status not null default 'published',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index events_institution_idx on events (institution_id, status);
create index events_window_idx on events (start_at, end_at);
create trigger events_updated before update on events
  for each row execute function set_updated_at();

-- ── event_sessions ──────────────────────────────────────────────
create type session_status as enum ('active', 'completed', 'aborted');

create table event_sessions (
  id              uuid primary key default gen_random_uuid(),
  event_id        uuid not null references events(id) on delete cascade,
  participant_id  uuid not null references profiles(id) on delete cascade,
  started_at      timestamptz not null default now(),
  ended_at        timestamptz,
  start_lat       numeric(9,6),
  start_lng       numeric(9,6),
  start_accuracy  numeric(7,2),
  end_lat         numeric(9,6),
  end_lng         numeric(9,6),
  end_accuracy    numeric(7,2),
  status          session_status not null default 'active',
  integrity_notes text,                            -- e.g. "left geofence at 14:02"
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index sessions_event_idx on event_sessions (event_id);
create index sessions_participant_idx on event_sessions (participant_id, status);
create trigger sessions_updated before update on event_sessions
  for each row execute function set_updated_at();

-- One active session per participant per event at a time.
create unique index sessions_active_unique
  on event_sessions (event_id, participant_id)
  where status = 'active';

-- ── evidence_blobs ──────────────────────────────────────────────
create table evidence_blobs (
  id              uuid primary key default gen_random_uuid(),
  session_id      uuid references event_sessions(id) on delete cascade,
  storage_path    text not null,                   -- bucket-relative path
  mime_type       text not null,
  sha256          text not null,                   -- on-device hash
  lat             numeric(9,6),
  lng             numeric(9,6),
  accuracy        numeric(7,2),
  captured_at     timestamptz not null,
  captured_by     uuid not null references profiles(id),
  created_at      timestamptz not null default now()
);
create index evidence_session_idx on evidence_blobs (session_id);
create index evidence_captured_by_idx on evidence_blobs (captured_by);
create unique index evidence_sha256_idx on evidence_blobs (sha256);  -- de-dupe

-- ── qr_handshakes (Pillar 2 — stub support) ─────────────────────
create type handshake_status as enum ('pending', 'confirmed', 'expired');

create table qr_handshakes (
  id              uuid primary key default gen_random_uuid(),
  event_id        uuid references events(id) on delete cascade,
  initiator_id    uuid not null references profiles(id),
  counterparty_id uuid references profiles(id),
  payload         jsonb not null,                  -- signed token; verified server-side
  status          handshake_status not null default 'pending',
  expires_at      timestamptz not null default (now() + interval '5 minutes'),
  confirmed_at    timestamptz,
  created_at      timestamptz not null default now()
);
create index handshakes_event_idx on qr_handshakes (event_id);

-- ── waste_manifests (Pillar 3 — stub support) ───────────────────
create type manifest_state as enum ('staged', 'in_transit', 'delivered', 'reconciled');

create table waste_manifests (
  id              uuid primary key default gen_random_uuid(),
  bag_code        text not null,
  waste_type      text not null,
  weight_kg       numeric(7,2),
  origin_institution_id uuid references institutions(id),
  current_state   manifest_state not null default 'staged',
  created_by      uuid references profiles(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index manifests_bag_idx on waste_manifests (bag_code);
create trigger manifests_updated before update on waste_manifests
  for each row execute function set_updated_at();

create table waste_handoffs (
  id              uuid primary key default gen_random_uuid(),
  manifest_id     uuid not null references waste_manifests(id) on delete cascade,
  from_role       user_role,
  to_role         user_role,
  from_user_id    uuid references profiles(id),
  to_user_id      uuid references profiles(id),
  photo_blob_id   uuid references evidence_blobs(id),
  signature_blob_id uuid references evidence_blobs(id),
  lat             numeric(9,6),
  lng             numeric(9,6),
  accuracy        numeric(7,2),
  occurred_at     timestamptz not null default now()
);
create index handoffs_manifest_idx on waste_handoffs (manifest_id);

-- ── audit_log (the BRSR / NIRF export source) ───────────────────
-- Append-only by convention. RLS in 0002 enforces this at the wire.
create table audit_log (
  id              bigserial primary key,
  actor_id        uuid references profiles(id),
  institution_id  uuid references institutions(id),
  entity_type     text not null,                   -- 'event_session', 'evidence_blob', ...
  entity_id       uuid,
  action          text not null,                   -- 'started', 'completed', 'evidence_added'
  metadata        jsonb,
  created_at      timestamptz not null default now()
);
create index audit_actor_idx on audit_log (actor_id, created_at desc);
create index audit_institution_idx on audit_log (institution_id, created_at desc);
create index audit_entity_idx on audit_log (entity_type, entity_id);

-- ── helper: claim the calling user's institution_id ─────────────
-- Used heavily by the RLS policies in 0002.
create or replace function current_institution_id() returns uuid as $$
  select institution_id from profiles where id = auth.uid();
$$ language sql stable security definer;

create or replace function current_role() returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql stable security definer;
