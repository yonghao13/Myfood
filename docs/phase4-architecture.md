# Phase 4 architecture: Supabase database

Phase 4 replaces the hardcoded test additive list with a real Postgres database on Supabase, holding a small (8-item) human-reviewable starter set. Nothing in `features/` or `navigation/` (beyond the `AdditiveDatabase` implementation swapped in) changed — this is exactly the seam [phase3-architecture.md](./phase3-architecture.md) called out.

## What's new

```
supabase/
├── schema.sql                          Tables + RLS policies (run once in Supabase SQL editor)
└── seed.sql                            8 researched additives, all `review_status = 'pending_review'`

src/
├── services/
│   └── supabaseClient.ts               Reads EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY, exports the client
│
├── domain/
│   ├── additives/
│   │   ├── types.ts                    AdditiveDatabase.lookup is now async (Promise<AdditiveEntry | undefined>)
│   │   ├── mockAdditiveDatabase.ts     Still used directly by unit tests; no longer ScanFlow's default
│   │   └── supabaseAdditiveDatabase.ts NEW — real implementation, now ScanFlow's default
│   │
│   └── analyzeIngredients.ts           Now async (awaits database.lookup per ingredient)
│
└── navigation/
    └── ScanFlow.tsx                    additiveDatabase defaults to supabaseAdditiveDatabase; awaits analyzeIngredients
```

## Why `lookup` had to become async

Phase 3's `AdditiveDatabase.lookup` was synchronous because the mock data was already in memory. A real database can't be queried synchronously, so the interface itself changed shape (`AdditiveEntry | undefined` → `Promise<AdditiveEntry | undefined>`), which meant:
- `analyzeIngredients` became `async`, `await`ing `database.lookup()` inside its loop.
- `ScanFlow.handleScanned` already awaits `lookupService.fetchByBarcode`; it now also awaits `analyzeIngredients`.
- `mockAdditiveDatabase.lookup` is declared `async` too (trivially resolves), so both implementations satisfy the same interface and all existing unit tests only needed `async`/`await` added, not rewritten.

## Data model and trust boundary (brief sections 7-8)

`schema.sql` creates `additives`, `additive_aliases`, `additive_sources`, `ai_resolutions` (unused until Phase 6), and `score_config` (holds the same severity deductions/band thresholds as `scoreConfig.ts` — kept in the database too so a future admin UI or Edge Function could read/update it without an app release). Row-level security enforces the trust rule at the database level, not just in application code:

- The public (`anon`) role can only `select` from `additives`/`additive_aliases`/`additive_sources` where the additive's `review_status = 'verified'`.
- There is no `insert`/`update`/`delete` policy for the public role at all — the app can never write to these tables under any circumstance.
- `ai_resolutions` has no public policy at all (Phase 6 concern; the Edge Function will use the service role key, which bypasses RLS, and a human reviews the dashboard).
- Seeding/reviewing happens via the Supabase SQL editor, which connects as the `postgres` role (has `BYPASSRLS`), so RLS being "on" doesn't block your own inserts/updates there.

`supabaseAdditiveDatabase.ts` fetches the full verified additive list **once** per app session (cached in a module-level variable) rather than one network call per ingredient token — the dataset is small and changes rarely, so this trades a small amount of staleness (a newly-verified additive won't appear until the app restarts) for far fewer round trips per scan.

## What's still pending_review

All 8 seeded additives (aspartame, titanium dioxide, MSG, sodium benzoate, potassium bromate, sodium nitrite, BHA, erythrosine/Red 3) are `pending_review` — the app currently shows 100/Good for every scan until the developer opens each `source_url` in `seed.sql`, confirms it says what `classification_text`/`summary` claim, and runs:

```sql
update additives set review_status = 'verified' where canonical_name = 'Aspartame';
```

per entry they've personally checked. This is deliberate per brief section 8 — nothing here is a trustworthy source until a human has looked at it.
