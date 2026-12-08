# Phase 3 architecture: ingredient parsing, alias matching, and scoring

Phase 3 builds on [phase2-architecture.md](./phase2-architecture.md) — the scan →
Open Food Facts lookup flow is unchanged. What's new is the `domain` layer actually
getting called: raw `ingredientsText` is now parsed, matched against an additive
database, and turned into a 0–100 score, all wired into the result screen. The
additive data itself is a small hardcoded test fixture; Phase 4 swaps that for a
real, human-verified database without touching anything above the
`AdditiveDatabase` interface.

## File structure (new/changed since Phase 2)

```
src/
├── navigation/
│   └── ScanFlow.tsx                     + additiveDatabase prop, calls analyzeIngredients
│
├── features/
│   └── result/
│       ├── ResultScreen.tsx             + renders ScoreSummary / FlaggedIngredientsList
│       └── components/
│           ├── ProductDetails.tsx       (unchanged — still shows raw ingredients text)
│           ├── ScoreSummary.tsx         NEW — big score number + Good/Caution/Avoid band
│           ├── FlaggedIngredientsList.tsx  NEW — flagged additives + unmatched count
│           └── OpenFoodFactsAttribution.tsx
│
└── domain/
    ├── analyzeIngredients.ts            NEW — orchestrates parse → match → score
    ├── ingredients/                     (unchanged — parsing pipeline from Phase 2)
    │
    ├── additives/
    │   ├── types.ts                     (unchanged — AdditiveEntry, AdditiveDatabase interface)
    │   └── mockAdditiveDatabase.ts      NEW — test-fixture-only data; Phase 4 replaces with real DB
    │
    └── scoring/                          NEW package
        ├── types.ts                     ScoreBand, ScoreResult
        ├── scoreConfig.ts               Versioned severity deductions + band thresholds
        └── computeScore.ts              100 − deductions, deduped by additive id, floored at 0
```

## Architecture

Same four layers as Phase 2, with the `domain` layer now actually load-bearing:

1. **navigation** — `ScanFlow` gains an `additiveDatabase` prop
   (default `mockAdditiveDatabase`), the same dependency-injection pattern already
   used for `lookupService`. When a lookup succeeds and has ingredient text, it calls
   `analyzeIngredients(text, additiveDatabase)` and stores the result alongside the
   lookup result in screen state.
2. **features** — `result` now composes two more presentational components
   (`ScoreSummary`, `FlaggedIngredientsList`) driven entirely by the
   `IngredientAnalysis | null` prop passed down from `ScanFlow`. Neither knows about
   parsing or the additive database directly.
3. **services** — unchanged from Phase 2.
4. **domain** — `analyzeIngredients` is the new orchestrator: it calls
   `parseIngredientList` (Phase 2's pipeline, now with a caller), runs each parsed
   ingredient through `additiveDatabase.lookup`, dedupes matches by `id`, and passes
   the flagged list into `computeScore`. `ingredients/*`, `additives/*`, and
   `scoring/*` remain pure and framework-free — `analyzeIngredients` is the only
   thing that composes them.

## Data flow

```
 (same scan → HTTP lookup as Phase 2, up through openFoodFactsLookupService)
                                          │
                                          │ if found && ingredientsText:
                                          │   analyzeIngredients(text, additiveDatabase)
                                          ▼
                          analyzeIngredients (src/domain/analyzeIngredients.ts)
                                          │
                                          │ parseIngredientList(text)      → ParsedIngredient[]
                                          │   (extract section → split tokens → normalize + E-number)
                                          │
                                          │ for each ParsedIngredient:
                                          │   additiveDatabase.lookup({ normalizedName, eNumber })
                                          │     → AdditiveEntry | undefined
                                          │
                                          │ dedupe matches by additive.id → flagged[]
                                          │ computeScore(flagged, scoreConfig)
                                          │   score = 100 − Σ severityDeductions (unique additives)
                                          │   band  = score >= 80 good | >= 50 caution | else avoid
                                          ▼
                          { flagged, unmatchedCount, score, band }  (IngredientAnalysis)
                                          │
                                          │ 4a. success → setScreen({ result, analysis })
                                          │ 4b. throw   → setScreen({ result: { error: true }, analysis: null })
                                          ▼
                                   ResultScreen(barcode, result, analysis)
                                          │
                     ┌────────────────────┼─────────────────────────┐
                     ▼                    ▼                         ▼
              'error' in result   found === false           found === true
              → InfoMessage        → InfoMessage             → ScoreSummary
              (network/HTTP        ("not in OFF DB yet,         + ProductDetails (raw text)
               failure)             OCR coming later")          + FlaggedIngredientsList
                                                                 + dev-only disclaimer
```

Key points:

- **Parsing/scoring lives above the UI, not inside it.** `ScanFlow` calls
  `analyzeIngredients` once per successful lookup and passes the result down as a
  plain `IngredientAnalysis | null` prop; `ProductDetails` still shows the raw
  `ingredientsText` string unchanged, so you can compare what the engine parsed
  against the original label text.
- **Scoring is deterministic and versioned.** `computeScore` dedupes flagged
  additives by `id` before subtracting (so three occurrences of the same additive
  only cost once), floors at 0, and reads deductions/band thresholds from
  `scoreConfig.ts` (`version: 1`) rather than hardcoding them — bump the version to
  retune without touching the scoring logic.
- **The mock additive list is explicitly not the real database.** `mockAdditiveDatabase.ts`
  is commented as test-fixture-only (4 entries: aspartame, titanium dioxide, MSG,
  sodium benzoate), and `ResultScreen` shows a disclaimer line whenever `analysis` is
  present. Phase 4 is the human-verification step required before any of these
  severities/citations are treated as real.
- **Unmatched ingredients are surfaced, not hidden.** `analyzeIngredients` tracks
  `unmatchedCount` separately from `flagged`, and `FlaggedIngredientsList` reports it
  ("N other ingredients not yet in our database") so a clean-looking score isn't
  confused with "every ingredient was checked."
- **The `AdditiveDatabase` interface is the seam for Phase 4.** `ScanFlow` takes
  `additiveDatabase` as a prop exactly like `lookupService`, so swapping
  `mockAdditiveDatabase` for a Supabase-backed implementation is a one-line change
  at the call site — nothing in `features/` or `domain/` needs to change.
