# Axei AI Vision

Tenant-aware platform foundation for tracking how businesses appear in AI search responses.

## Get started

1. Create a Supabase project and set the values in `.env.local` from `.env.example`.
2. Run the migration in `supabase/migrations/0001_initial_schema.sql` in the Supabase SQL editor (or via the Supabase CLI).
3. Install dependencies: `npm install`.
4. Start the app: `npm run dev`.

## Architecture

- `src/app/(auth)` — public authentication routes.
- `src/app/(app)` — authenticated tenant workspace routes.
- `src/features` — domain-specific UI and repositories.
- `src/lib/supabase` — browser/server Supabase clients and auth helpers.
- `supabase/migrations` — database, RLS policies, scoring primitives.

All business data is scoped through `organization_members`; RLS enforces that scope in the database. AI provider jobs should write immutable `ai_responses` and derived `visibility_snapshots`, rather than fabricating dashboard data in the client.
