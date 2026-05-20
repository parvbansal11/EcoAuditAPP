# Extending EcoAudit

How to add the things you're most likely to add next, without
breaking the patterns already in place.

## Add a new pillar screen

Suppose you want to add Pillar 5 — Carbon Accounting.

1. **Pick a route group.** It lives under `(app)/`. Create:
   ```
   app/(app)/carbon/
     _layout.tsx     # Stack
     index.tsx       # Pillar landing
   ```
2. **Add a tab** in `app/(app)/_layout.tsx`:
   ```tsx
   <Tabs.Screen
     name="carbon"
     options={{ title: "Carbon", tabBarIcon: ({ color: c }) => <CarbonIcon color={c} /> }}
   />
   ```
3. **Add the icon** in `src/ui/Icons.tsx` following the existing
   stroke style (single weight, sharp ends, monochrome).
4. **Mirror the Capture pattern**:
   - Screen wraps content in `<Screen>` from `src/ui/Screen.tsx`
   - Sections use `<Stack gap="3xl">` and an `Eyebrow + Display`
     opening pair
   - Cards are `<Card padding="lg">`, never `boxShadow`
5. **Audit-log every write.** Use `writeAudit(...)` in `src/lib/audit.ts`
   inside whatever mutation hook you create.

## Add a new role

Currently `student`, `coordinator`, `auditor` are surfaced; the enum
also reserves `hostel_staff`, `transporter`, `recycler` for Phase 3.

To unlock a reserved role:

1. **Expose it in onboarding** — the institution-setup screen and the
   admin dashboard (when built) are the only places roles are assigned.
   Profile RLS forbids self-escalation; a coordinator (or a service
   role) has to set roles on the server side.
2. **Add RLS policies** in `supabase/migrations/0004_<feature>.sql`.
   Don't edit existing migration files — Supabase enforces ordering.
3. **Add screens** under the matching route group. Use `useAuthStore`
   `(s) => s.profile.role` to render conditionally.

To add a brand-new role:

1. Add a new migration: `alter type user_role add value 'new_role'`.
2. Update `src/types/database.ts` `UserRole` union.
3. Repeat the steps above.

## Add a new table

1. Write a new migration `supabase/migrations/000X_<feature>.sql`. The
   existing files document the conventions: enums up top, FKs explicit,
   indexes on every FK column, `updated_at` trigger on mutable tables.
2. Add an RLS migration in the same file (or a sibling `_rls.sql`):
   `alter table <name> enable row level security;` then policies.
3. Add the row type to `src/types/database.ts`.
4. Add the read hook in `src/hooks/` using TanStack Query, and the
   write hook beside it.
5. If the table records business actions, write an `audit_log` row
   from the write hook. Always.

## Connect a new file picker / capture source

For example, "import a PDF receipt".

1. Add the Expo module: `npx expo install expo-document-picker`.
2. Add the permission to `app.json` if the platform needs one.
3. Bind the file to a session via `evidence_blobs` — the table is
   generic over `mime_type`, you don't need a new table.
4. Hash before upload using `sha256File` from `src/lib/hash.ts`.

## Add a Supabase Edge Function

For things that must run server-side (signing QR payloads, generating
Evidence Pack PDFs, sending email).

```bash
supabase functions new <name>
# implement supabase/functions/<name>/index.ts
supabase functions deploy <name>
```

Call from the client with `supabase.functions.invoke('<name>', { body })`.
Edge Functions run on Deno; pick libraries accordingly.

## Tokens and brand alignment

Anything visual ends up in `src/theme/tokens.ts`. Two rules:

1. **One accent.** EcoAudit green is the only color used to direct
   attention. Gold is reserved for eyebrow micro-labels and the single
   accent stroke in the logo. Status colors are functional only.
2. **No new fonts.** Playfair Display (serif headings + display) and
   IBM Plex Sans (body + UI) cover everything. If you find yourself
   wanting a third, you probably want a different *size* of an
   existing one.
