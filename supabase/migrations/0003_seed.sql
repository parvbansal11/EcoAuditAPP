-- ════════════════════════════════════════════════════════════════
--  EcoAudit — seed data for local dev
-- ════════════════════════════════════════════════════════════════
--
-- Run this manually after migrating; it's not idempotent (uses fixed
-- UUIDs so subsequent runs will conflict). Easiest path:
--   `supabase db reset` resets the schema, then re-runs migrations
--   in order — seed included.
--
-- One institution (DTU) with a rough campus geofence polygon, and
-- three events that demo "active now / upcoming / past".
-- ════════════════════════════════════════════════════════════════

insert into institutions (id, name, short_name, geofence) values
  (
    'd700001d-0000-0000-0000-000000000001',
    'Delhi Technological University',
    'DTU',
    -- GeoJSON polygon, rough bounding box of the DTU Shahbad Daulatpur campus.
    '{
      "type": "Polygon",
      "coordinates": [[
        [77.1100, 28.7470],
        [77.1230, 28.7470],
        [77.1230, 28.7560],
        [77.1100, 28.7560],
        [77.1100, 28.7470]
      ]]
    }'::jsonb
  );

insert into events (id, institution_id, title, kind, description, start_at, end_at, status) values
  (
    'e7000001-0000-0000-0000-000000000001',
    'd700001d-0000-0000-0000-000000000001',
    'Hostel Block 6 Waste Segregation Drive',
    'waste',
    'Volunteer-led segregation of dry/wet waste at Hostel Block 6 collection point.',
    now() - interval '30 minutes',
    now() + interval '90 minutes',
    'published'
  ),
  (
    'e7000001-0000-0000-0000-000000000002',
    'd700001d-0000-0000-0000-000000000001',
    'NSS Community Outreach — Govt. School Pitampura',
    'social',
    'Weekend STEM teaching session counted toward NEP / NCrF community engagement credits.',
    now() + interval '2 days',
    now() + interval '2 days 4 hours',
    'published'
  ),
  (
    'e7000001-0000-0000-0000-000000000003',
    'd700001d-0000-0000-0000-000000000001',
    'Campus Tree Census — Block C',
    'sustainability',
    'Annual carbon-sink baseline measurement for NAAC Green Audit submission.',
    now() - interval '7 days',
    now() - interval '6 days 21 hours',
    'closed'
  );
