# Supabase setup

Migrations applied in order:
1. `0001_init.sql` — schema (tables, enums, triggers, helper functions)
2. `0002_rls.sql` — Row Level Security policies
3. `0003_seed.sql` — DTU + three demo events (dev only)

## First-time setup

```bash
# 1. Create a project at https://supabase.com/dashboard
# 2. Install the CLI:
brew install supabase/tap/supabase

# 3. From the app root:
supabase login
supabase link --project-ref YOUR-PROJECT-REF
supabase db push
```

## Storage bucket

The schema references a `storage.objects` bucket called `evidence`.
Create it before the app can upload photos:

1. Supabase dashboard → Storage → New bucket
2. Name: `evidence`. Public: **off**.
3. Then go to Storage → Policies and add the policies from the bottom
   of `0002_rls.sql` (currently commented).

## Local dev (optional)

If you want a local Postgres instead of pushing to the hosted project:

```bash
supabase start          # boots local Postgres + studio at localhost:54323
supabase db reset       # applies migrations + seed
```

Point `EXPO_PUBLIC_SUPABASE_URL` at `http://localhost:54321` and use
the local anon key printed by `supabase start`.
