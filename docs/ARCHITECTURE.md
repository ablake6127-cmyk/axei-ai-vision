# Axei AI Vision architecture

## Product boundaries

The web app owns tenant administration, monitoring configuration and reporting. A future provider integration runs separately (for example, a Vercel Cron job or queue worker): it reads active prompts, writes immutable `ai_responses`, extracts entity mentions/citations, then writes daily `visibility_snapshots` and `recommendations`. The dashboard never invents results.

## Multi-tenancy and security

`organizations` is the tenant boundary. A user can belong to many organizations through `organization_members`, with owner, admin, analyst and viewer roles. Every business belongs to exactly one organization, and all downstream records are reached through a business. Row-level security verifies organization membership at the database, so the client cannot cross a tenant boundary by changing an ID.

Use a server-only Supabase service-role client for the scheduled integration worker. Never expose the service-role key in `NEXT_PUBLIC_*` variables.

## Monitoring model

| Concern | Table | Notes |
| --- | --- | --- |
| Business profile | `businesses` | Locality, category and URL define the entity being monitored. |
| Competitive set | `competitors` | Business-scoped; keeps competitor lifecycle separate from results. |
| Query configuration | `prompts` | Locale, intent, tags, status and cadence make runs reproducible. |
| Provider execution | `ai_responses` | Immutable raw JSON, normalized text, model metadata and error state. |
| Analysis | `response_entities`, `response_citations` | Extracted mentions, position, sentiment, snippets and sources. |
| Reporting | `visibility_snapshots`, `recommendations` | Versioned, derived daily aggregates for fast reporting. |

## Visibility score v1

Score each completed response for a monitored business, then aggregate by business/model/day:

`visibility = 0.45 × mention_rate + 0.25 × position_score + 0.20 × citation_rate + 0.10 × sentiment_score`

All terms are normalized to 0–100:

- `mention_rate`: share of eligible responses that mention the business.
- `position_score`: `100 / first_position`, or `0` if absent; cap at 100.
- `citation_rate`: share of responses that cite the monitored website/domain.
- `sentiment_score`: positive 100, neutral 60, mixed 40, negative 0; average mentioning responses.

Store the resulting score alongside its inputs and a `score_version`. This makes recalculation and future weighting changes transparent without changing raw provider evidence.

## Application layout

- `src/app/(auth)`: browser authentication flows.
- `src/app/(app)/dashboard`: authenticated workspace pages.
- `src/features/dashboard`: data contracts and repository layer.
- `src/components/dashboard`: reusable presentation components.
- `src/lib/supabase`: client/server/middleware auth boundary.

The app is Vercel-ready: it uses the App Router, server components for protected dashboard reads, standard environment variables, and no persistent local runtime state.
