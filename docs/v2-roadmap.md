# V2 roadmap

Deferred until after the v1 app (scan → lookup → parse → score) is built and working end-to-end. These are UX/trust improvements on top of the v1 scoring engine, not changes to the scoring logic itself.

## 1. Score guidance — explain how the score is calculated

Users currently see a 0–100 number and a Good/Caution/Avoid band (`src/domain/scoring/computeScore.ts`, `scoreConfig.ts`) with no explanation of where it comes from.

- Add an in-app "How is this calculated?" view, reachable from `ScoreSummary`.
- Explain in plain language: starts at 100, each flagged additive deducts points by severity, duplicates only count once, floors at 0, band thresholds (≥80 good / ≥50 caution / else avoid).
- Show the `scoreConfig` version so users can tell if the methodology changed between scans.
- Keep the disclaimer that the additive database is still growing (unmatched ingredients aren't "cleared").

## 2. Ingredient UI — visuals + real-world harm examples

`FlaggedIngredientsList` currently renders flagged additives as plain text rows.

- Add an icon/image per additive (or per severity tier) instead of text-only rows.
- For each flagged additive, show a short, sourced example of the negative health effect/consequence associated with it (not just a severity label) — e.g. what titanium dioxide or aspartame is linked to, with a citation.
- Needs a real, human-verified additive database (Phase 4 concern) before harm claims can ship — sourcing/citation review is a hard prerequisite, not optional polish.

## 3. Product search + ranking (e.g. "healthiest milk")

v1 is scan-only (barcode → single product → score). v2 adds a search entry point: user types a category/keyword (e.g. "milk"), app finds matching products in Open Food Facts, runs each through the existing `analyzeIngredients` pipeline, and shows them ranked best-to-worst score.

- New search screen/flow alongside the existing scan flow — not a replacement for it.
- Needs an Open Food Facts *search* API call (by product name/category), not just the existing barcode lookup (`services/openFoodFactsLookupService.ts` only looks up by barcode today).
- Score each search result through the same `analyzeIngredients` → `computeScore` pipeline used by the scan flow, so ranking logic isn't duplicated.
- Sort/display results by score descending; reuse `ScoreSummary`-style presentation per result rather than inventing a new score UI.
- Open questions to resolve before implementation: how many results to fetch/rank per search (pagination/perf), and what to show for results whose ingredient text is missing/unparseable (exclude vs. show as "unscored").

## 4. OCR text review step before scoring

Phase 5's OCR pipeline (`recognizeText` → `analyzeIngredients`) feeds the *entire* text ML Kit reads off a label photo straight into scoring — nutrition tables, allergen warnings, marketing copy, and all, not just the ingredients section. The project brief (section 5) explicitly anticipates this: *"OCR is noisy: use fuzzy matching with a conservative threshold. If confidence is low, ask the user to confirm the text instead of guessing."* v1 ships without that safety net; deferred here rather than fixed at Phase 5 time (developer decision, 2026-09-21).

- Add an editable review screen between `LabelPhotoScreen`'s capture and `analyzeIngredients`: show the OCR'd text (or just the `extractIngredientsSection`-derived portion) in a text input, let the user trim/correct it, then score the edited version.
- No fuzzy-matching algorithm needed for this — it's a manual confirmation step, not automated confidence scoring.
- Risk while this is unfixed: a photo of a label can silently produce a wrong score with no indication anything went wrong, which cuts against the brief's #1 stated priority (trust/accuracy over "just asking an AI"). Worth prioritizing early in v2, not left until last.

## Constraints

- Do not touch `computeScore`/`scoreConfig` logic — items 1 and 2 are presentation and explanation only; item 3 reuses scoring as-is rather than forking it.
- Any health-effect copy needs a citation before it ships (legal/accuracy risk if unsourced).
