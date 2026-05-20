# EcoAudit App — Architecture

This doc captures the *why* behind decisions that aren't obvious from
reading the code, plus the multi-phase plan you can hand to a future
contributor (or future you).

## North star

EcoAudit produces **audit-grade evidence**. Every architectural choice
should be evaluated against one question: *would a SEBI BRSR auditor or
a NAAC inspector accept what we're showing them?*

That biases the design toward:
- Immutable, append-only audit trails (`audit_log` is never updated or deleted)
- Cryptographic file integrity (SHA-256 on every evidence blob)
- Server-side proof of presence (GPS + geofence + timestamps the user can't fake)
- Strict row-level security so leakage between institutions is structurally impossible

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Expo SDK 51 + React Native | Single TypeScript codebase for iOS + Android, first-class modules for camera/location/secure-storage. |
| Routing | Expo Router (file-based) | Typed routes via `experiments.typedRoutes`; route groups `(auth)` / `(app)` for auth gating. |
| Data | Supabase (Postgres + Auth + Storage + Realtime) | Row Level Security is the security model; we lean on it. |
| State | Zustand (UI) + TanStack Query (server cache) | Tiny + battle-tested. No Redux. |
| Hashing | expo-crypto | SHA-256 evidence integrity. |
| Fonts | @expo-google-fonts/* | Playfair + IBM Plex bundled at build, work offline first launch. |

## Data model

Nine tables. See `supabase/migrations/0001_init.sql` for the full DDL.

```
institutions ── 1:N ── events ── 1:N ── event_sessions ── 1:N ── evidence_blobs
   │                                          │
   └── 1:N ── profiles (auth.users 1:1)       └── owned by profile (participant_id)

qr_handshakes     ── many-to-many across profiles, scoped to events
waste_manifests   ── 1:N ── waste_handoffs

audit_log         ── append-only stream; entity_type + entity_id link back
```

### Why these tables (in plain English)

- **institutions** — campuses, with an optional GeoJSON polygon. Phase 0 keeps
  geofence checks client-side; Phase 5 switches to PostGIS for trustless checks.
- **profiles** — joined to `auth.users` 1:1. Holds role + institution.
- **events** — the activity being captured. Has its own time window and
  optional geofence (overrides institution's).
- **event_sessions** — one row per participant per event. `start_lat/lng` and
  `end_lat/lng` are the proof-of-presence anchors.
- **evidence_blobs** — photo / video / signature, stored in the `evidence`
  Storage bucket, indexed by `sha256` to detect tampering and dedupe.
- **qr_handshakes** — Pillar 2's two-sided verification. The row exists in
  Phase 0 even though the flow isn't built — the model doesn't need to change.
- **waste_manifests / waste_handoffs** — Pillar 3's chain of custody.
- **audit_log** — the BRSR Core export source. RLS makes it append-only.

### RLS in 30 seconds

Two helper functions in `0001_init.sql` make policies readable:

```sql
current_institution_id()  -- returns profiles.institution_id for auth.uid()
current_role()            -- returns profiles.role for auth.uid()
```

Then every policy is one of:
- `institution_id = current_institution_id()` — scoped reads
- `participant_id = auth.uid()` — ownership writes
- `current_role() = 'coordinator'` — privileged writes
- `for insert` only, no `for update / delete` — append-only

## Phased plan

### Phase 0 — Foundation (this scaffold)

- Expo + Supabase wired up
- Auth via OTP, profile + institution setup
- Pillar 1 (Capture) fully wired
- Pillars 2/3/4 routed with stubs documenting what to build
- Theme + UI primitives derived from the marketing site + Notion
- Audit log feed (read-only) for Pillar 4

### Phase 1 — Capture, hardened (1–2 weeks)

- Background location tracking with `expo-task-manager`
- Geofence violation detection writes `geofence_violation` audit rows in real time
- Photo watermarking (lat/lng/timestamp burned into the image)
- Resumable Storage uploads (the upload-queue table)

### Phase 2 — Mutual Proof Verification (1–2 weeks)

- Show-my-code: signed JWT payload encoded as QR via `react-native-qrcode-svg`
- Scan-a-code: `expo-camera` barcode scanner; verify signature server-side
  (Supabase Edge Function)
- Two-row insert into `qr_handshakes` on confirm; both sides audit
- Anti-replay: nonce + 5-minute expiry already in the schema

### Phase 3 — Waste Chain-of-Custody (2–3 weeks)

- Expose `hostel_staff`, `transporter`, `recycler` roles in onboarding
- Hostel screen: create manifest (bag_code, type, weight, photo)
- Transporter screen: scan-on-pickup + scan-on-dropoff (two handoff rows)
- Recycler screen: confirm-inflow closes the manifest
- Reconciliation report: any manifest stuck in `in_transit` for >24h is flagged

### Phase 4 — Continuous Logging → Evidence Pack (1 week)

- Auditor role gets a "Generate Evidence Pack" action
- Server-side function builds a PDF + signed-CSV bundle from `audit_log`
  filtered by date range and entity
- Download URL is short-lived signed; download itself is audit-logged

### Phase 5 — Hardening (ongoing)

- Offline-first: write-queue table on-device; TanStack Query persistence
- PostGIS for trustless geofence + spatial reports
- Push notifications (event reminders, handshake requests, manifest stalls)
- EAS builds + App Store submission
- E2E tests with Maestro

## What we deliberately are *not* doing yet

- **Blockchain anchoring.** The pitch deck listed Polygon. We will anchor
  audit-log hashes to an L2 in Phase 6 as a publicity feature, but it is
  not a substitute for RLS + signed audit rows.
- **A web admin app.** Coordinator workflows live in the mobile app for
  now. A Next.js admin surface is justified once we have >1 institution.
- **Native modules.** Everything we need is in Expo's prebuilt modules.
  We stay in Expo Go territory as long as possible.
