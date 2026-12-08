# FoodSafe — Project Brief for Claude Code

> Read this whole file before writing any code. Work in the phases listed in section 10. Ask before making any big decision that this file does not cover.

---

## 1. What we are building

**FoodSafe** is a mobile app for supermarket shoppers. The user scans a food product's **barcode** or its **ingredient label**. The app returns:

1. An **overall product score (0–100)**
2. A list of **flagged ingredients**, each with a severity level and a **cited source** (for example IARC, EFSA)

Goal: **real public launch** through the app stores. Android only for now. No deadline. Running cost must stay **near zero** (free tiers only).

## 2. Why this must beat "just asking an AI"

A general chatbot can already read a photo of a label. FoodSafe only justifies existing if it is better on these points. **Priority order (most important first):**

1. **Trust in sources and accuracy** — every flag comes from a curated database with a citation. Never invent health claims.
2. **Near-zero cost per scan** — the database answers most scans. AI is a last-resort fallback only, capped and cached.
3. **Fast result (a few seconds)** — barcode/cache first, on-device OCR, no network call for known ingredients.
4. **Clean, friendly UI** — one-glance score, red/yellow/green flags.

When two goals conflict, the higher one wins.

## 3. Decisions made by the developer (do not re-ask)

| Topic | Decision |
|---|---|
| User / scenario | Shopper in a supermarket wanting a quick scan |
| Goal | Real public launch through the app stores |
| Verdict source | **Hybrid**: curated DB first, AI only for unknown ingredients |
| Ingredient database | **Own health list** built from cited public sources (IARC, EFSA, etc.). Start with ~30 verified additives, grow to ~200 |
| Result format | Overall score 0–100 **plus** flagged ingredients |
| v1 extra feature | Scan history saved on the phone (only this one) |
| Label language | **English only** in v1 |
| Budget | Near zero — free tiers only |
| Platform | Android. **APK for testing now**. The public distribution channel will be decided later, after testing (section 12) |
| Developer experience | No prior mobile framework; asked Claude to pick the easiest stack (Expo) |
| Deadline | None |

## 4. Tech stack (recommended)

| Layer | Choice | Notes |
|---|---|---|
| App | **Expo (React Native) + TypeScript** | Same codebase can ship to iOS later |
| Barcode scan | `expo-camera` barcode scanning | Built in |
| OCR | On-device **Google ML Kit text recognition** (free, offline) | Needs an Expo **development build** (not Expo Go). Check the current best-maintained React Native wrapper before choosing one |
| Local storage | `expo-sqlite` | Scan history and local cache |
| Backend | **Supabase free tier** (Postgres + Edge Functions) | Holds the additive database; keeps AI keys off the device |
| Product lookup | **Open Food Facts API** | Free. Needs a proper `User-Agent`. Data is ODbL-licensed: **show attribution** |
| AI fallback | Small, cheap model called **only from an Edge Function** | Provider to be decided (see section 12) |
| Build/release | EAS Build (or a local Android build) | **APK** for testing and sharing: free, no store needed. Google Play needs an **AAB** build and a one-time ~$25 fee. iOS ($99/year) postponed. Check current EAS free-plan build limits |

Alternative considered: Flutter (good ML Kit and scanner packages). Expo was picked because it is easier for a first mobile project and TypeScript is strongly supported by Claude Code.

## 5. Scan pipeline

```
Scan barcode ───► Local cache hit? ───► show result
                      │ no
                      ▼
           Open Food Facts lookup ───► has ingredient text? ───┐
                      │ no                                    │
                      ▼                                       │
        User photographs ingredient label                     │
                      │                                       │
                      ▼                                       │
             On-device OCR (ML Kit) ──────────────────────────┤
                                                              ▼
                              Parse + normalize ingredient list
                                                              │
                                                              ▼
                          Match each ingredient in curated DB
                                │ matched            │ not matched
                                ▼                    ▼
                          Use DB entry     AI fallback (server, capped,
                                           result cached, marked "unverified")
                                                              │
                                                              ▼
                                   Score engine → score + flagged list
                                                              │
                                                              ▼
                                 Show result + save to local history
```

**Parsing rules (v1, English):**
- Find the text after "Ingredients:" and stop at "Contains:", "May contain:", or a nutrition block.
- Split on commas, but **respect parentheses** (e.g. `Emulsifier (Soy Lecithin, E322)`).
- Normalize: lowercase, trim, strip percentages, extract E-numbers with a regex (`E\d{3}[a-z]?`).
- Resolve names through an **alias table** (e.g. "monosodium glutamate", "MSG", "E621" → one additive).
- OCR is noisy: use fuzzy matching with a conservative threshold. If confidence is low, ask the user to confirm the text instead of guessing.

## 6. Scoring model

The score must be **deterministic, transparent, and versioned**. Users must be able to see why a product got its score.

**Proposed starting values (tune later; keep them in a versioned config, not hardcoded):**

| Severity | Typical basis | Deduction |
|---|---|---|
| High | IARC Group 1 or 2A, or banned/restricted in a major jurisdiction | −30 |
| Moderate | IARC Group 2B, or a regulator has flagged safety concerns | −15 |
| Low | Limited or contested evidence | −5 |
| Unverified | Not in the DB (AI-resolved) | 0, but shown as "unverified" |

- Start at 100, subtract deductions, floor at 0. Repeated occurrences of the same additive count once.
- Bands: **80–100 Good**, **50–79 Caution**, **0–49 Avoid**.
- The score reflects **listed ingredients only**. It does not know amounts and does not cover nutrition (sugar, salt, fat). Say this in the UI.
- Write unit tests for the score engine with fixed example ingredient lists.

## 7. Data model (Supabase)

- `additives`: id, canonical_name, e_number, category, severity, summary, `review_status` (`verified` | `pending_review`)
- `additive_aliases`: alias, additive_id
- `additive_sources`: additive_id, source_name (IARC/EFSA/…), source_url, classification_text, date_checked
- `ai_resolutions`: normalized_name, result_json, model, created_at, `review_status` (default `pending_review`)
- `score_config`: version, severity_deductions, band_thresholds

**Local (on device, SQLite):** `scan_history`, `product_cache`. No user accounts in v1.

## 8. Data sourcing and trust rules (critical)

- The health list is **built by the developer from cited public sources** (IARC, EFSA, etc.). Start with about **30 verified additives** to prove the flow, then grow to about **200 common additives** (preservatives, colours, sweeteners, emulsifiers, flavour enhancers).
- Open Food Facts is used only for barcode/product and ingredient-text lookup. It is **never** a source of health claims.
- **Every entry needs at least one cited public source and a `date_checked`.** No source means no entry.
- Claude Code may help draft entries and a seed script, but **a human (the developer) must verify each entry against its source**. Mark unverified drafts `pending_review` and do not ship them as facts.
- Illustrative examples to verify, not to trust blindly: aspartame (E951) was classified IARC Group 2B in 2023; titanium dioxide (E171) is no longer authorised as a food additive in the EU.
- AI-resolved ingredients must always show as **"unverified"** in the UI and must not affect the score until reviewed.

## 9. Wording, legal, and store-policy rules

- Use sourced language: **"IARC Group 2B — possibly carcinogenic to humans"**, never "this causes cancer".
- Show a clear disclaimer: *"For information only. Not medical advice."*
- Show source names and a link for each flag.
- Show Open Food Facts attribution where its data is used.
- Prepare a **privacy policy** before the Play Store submission (camera permission, no personal data collected in v1).
- Google Play requires a data-safety form; fill it accurately.

## 10. Build phases

Finish and check each phase before starting the next.

1. **Project setup**: Expo + TypeScript, lint, folder structure, dev build running on a real Android phone.
2. **Scanner**: barcode scan working end to end with Open Food Facts lookup and a simple result screen.
3. **Ingredient engine**: parser + alias matching + score engine, all unit-tested, using mock data.
4. **Database**: Supabase schema, seed script, a small verified starter set (~30 additives) to prove the flow.
5. **OCR**: label photo → ML Kit → parser → result. Test on real English labels.
6. **AI fallback**: Edge Function with rate limits, daily spending cap, result caching, and a kill switch.
7. **History + UI polish**: scan history, score dial, flag cards, disclaimers, attribution.
8. **Expand DB** to the full starter list (human-verified), then share an **APK** with a few testers.
9. **Public release** through the channel the developer decides (section 12). iOS is a later project.

## 11. Cost controls

- Order of lookup is always: local cache → Open Food Facts → curated DB → AI (last).
- Cache every AI result so the same ingredient is never paid for twice.
- Per-device and global daily limits on AI calls, plus an emergency off switch.
- Note: Supabase free projects can be **paused after a period of inactivity**. Plan a keep-alive or a simple health check.
- Never put API keys in the app bundle.

## 12. Open items (ask the developer, do not guess)

- **Public distribution channel (developer chose to decide later, after APK testing):** Google Play (AAB, one-time ~$25, auto-updates, more user trust), direct APK download only (free, but users must allow installs from unknown sources, no auto-updates, security warnings), or both
- App name and package ID
- AI provider for the fallback (compare current free tiers and prices before choosing)
- Which OCR wrapper for React Native/Expo is currently best maintained
- Where to host the privacy policy
- Whether a monetization plan exists (none assumed for v1)

## 13. Out of scope for v1

Multiple languages, user accounts and cloud sync, personal allergy profiles, product comparison, nutrition scoring, iOS release, offline copy of the entire additive DB (consider later).

## 14. Rules for Claude Code

- Verify library versions and APIs against current docs before using them. Do not rely on memory.
- Keep code simple and commented for a developer who is new to mobile.
- Do not fabricate health data, sources, or citations under any circumstance.
- Explain each phase briefly and wait for the developer to confirm before moving on.
- Put secrets in environment variables and never commit them.
- Add tests for the parser and score engine before building UI on top of them.
- Build **APKs only** for now. Do not set up Play Store publishing until the developer decides the distribution channel.
- When the developer says "not sure, advise me", explain the options and trade-offs and let the developer make the final decision. Do not decide for them.
