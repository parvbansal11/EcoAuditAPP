-- ════════════════════════════════════════════════════════════════
--  EcoAudit — Row Level Security
-- ════════════════════════════════════════════════════════════════
--
-- Rules of thumb encoded below:
--   • Institution scoping: a row is visible only if it belongs to
--     the caller's institution. Auditors see everything in their
--     institution but write nothing.
--   • Ownership: participants read/write their own sessions and the
--     evidence they captured. Coordinators read all sessions in
--     their institution.
--   • Append-only audit_log: only INSERT for any authed user; reads
--     scoped to institution; no UPDATE/DELETE policies => denied.
--
-- These are intentionally readable rather than maximally clever.
-- Optimize when (and only when) a real workload demands it.
-- ════════════════════════════════════════════════════════════════

alter table institutions    enable row level security;
alter table profiles        enable row level security;
alter table events          enable row level security;
alter table event_sessions  enable row level security;
alter table evidence_blobs  enable row level security;
alter table qr_handshakes   enable row level security;
alter table waste_manifests enable row level security;
alter table waste_handoffs  enable row level security;
alter table audit_log       enable row level security;

-- ── institutions ────────────────────────────────────────────────
-- Everyone authed can read institutions (it's a tiny table used in
-- onboarding). Writes locked down to service role for now.
create policy "institutions_read" on institutions
  for select to authenticated using (true);

-- ── profiles ────────────────────────────────────────────────────
create policy "profiles_self_read" on profiles
  for select to authenticated
  using (id = auth.uid());

create policy "profiles_same_institution_read" on profiles
  for select to authenticated
  using (institution_id = current_institution_id());

create policy "profiles_self_update" on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
-- ↑ users can update their own name etc. but cannot escalate their role.

-- ── events ──────────────────────────────────────────────────────
create policy "events_read_same_institution" on events
  for select to authenticated
  using (institution_id = current_institution_id() and status = 'published');

create policy "events_coordinator_write" on events
  for all to authenticated
  using (
    institution_id = current_institution_id()
    and current_role() = 'coordinator'
  )
  with check (
    institution_id = current_institution_id()
    and current_role() = 'coordinator'
  );

-- ── event_sessions ──────────────────────────────────────────────
-- Participant: read + write own.
create policy "sessions_self_read" on event_sessions
  for select to authenticated using (participant_id = auth.uid());

create policy "sessions_self_insert" on event_sessions
  for insert to authenticated with check (
    participant_id = auth.uid()
    and exists (
      select 1 from events e
      where e.id = event_id
        and e.institution_id = current_institution_id()
        and e.status = 'published'
    )
  );

create policy "sessions_self_update" on event_sessions
  for update to authenticated
  using (participant_id = auth.uid())
  with check (participant_id = auth.uid());

-- Coordinator: read all in institution.
create policy "sessions_coordinator_read" on event_sessions
  for select to authenticated
  using (
    current_role() in ('coordinator', 'auditor')
    and exists (
      select 1 from events e
      where e.id = event_id and e.institution_id = current_institution_id()
    )
  );

-- ── evidence_blobs ──────────────────────────────────────────────
create policy "evidence_self_read" on evidence_blobs
  for select to authenticated using (captured_by = auth.uid());

create policy "evidence_self_insert" on evidence_blobs
  for insert to authenticated with check (
    captured_by = auth.uid()
    and exists (
      select 1 from event_sessions s
      where s.id = session_id and s.participant_id = auth.uid()
    )
  );

create policy "evidence_coordinator_read" on evidence_blobs
  for select to authenticated using (
    current_role() in ('coordinator', 'auditor')
    and exists (
      select 1 from event_sessions s
        join events e on e.id = s.event_id
      where s.id = session_id
        and e.institution_id = current_institution_id()
    )
  );

-- ── qr_handshakes (Phase 2 — minimal policies) ──────────────────
create policy "handshakes_involved_read" on qr_handshakes
  for select to authenticated using (
    initiator_id = auth.uid() or counterparty_id = auth.uid()
  );

create policy "handshakes_initiator_insert" on qr_handshakes
  for insert to authenticated with check (initiator_id = auth.uid());

create policy "handshakes_counterparty_confirm" on qr_handshakes
  for update to authenticated
  using (counterparty_id = auth.uid())
  with check (counterparty_id = auth.uid());

-- ── waste_manifests / waste_handoffs (Phase 3 stubs) ────────────
-- Read access during Phase 0 is intentionally broad (institution-scoped);
-- locked down once the role taxonomy is finalized in Phase 3.
create policy "manifests_institution_read" on waste_manifests
  for select to authenticated
  using (origin_institution_id = current_institution_id());

create policy "handoffs_institution_read" on waste_handoffs
  for select to authenticated using (
    exists (
      select 1 from waste_manifests m
      where m.id = manifest_id
        and m.origin_institution_id = current_institution_id()
    )
  );

-- ── audit_log ───────────────────────────────────────────────────
-- ANY authed user may INSERT (every business action writes an audit row).
-- Reads are institution-scoped. No update/delete policies => disallowed.
create policy "audit_insert" on audit_log
  for insert to authenticated with check (actor_id = auth.uid());

create policy "audit_institution_read" on audit_log
  for select to authenticated
  using (institution_id = current_institution_id());

-- ── storage bucket (evidence) ───────────────────────────────────
-- Create with `supabase storage create evidence --public=false` or
-- run the equivalent from the dashboard. Then apply these policies
-- to storage.objects (Supabase manages that table for you).

-- The policies below are scaffolds; uncomment after creating bucket.
--
-- create policy "evidence_storage_insert" on storage.objects
--   for insert to authenticated with check (
--     bucket_id = 'evidence' and owner = auth.uid()
--   );
-- create policy "evidence_storage_read_own" on storage.objects
--   for select to authenticated using (
--     bucket_id = 'evidence' and owner = auth.uid()
--   );
