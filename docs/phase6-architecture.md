# Phase 6 architecture: AI fallback for unmatched ingredients

Phase 6 adds the last piece of the pipeline diagram from the brief (section 5): when an ingredient doesn't match anything in the curated `additives` table, a Supabase Edge Function asks an AI model whether it looks like an additive worth a closer look. The result is cached, rate-limited, and **never affects the score** — it's surfaced to the user labeled "unverified," per brief section 8.

**Provider: Groq** (decided 2026-09-21). Compared against Google Gemini, OpenAI, and Anthropic Claude by free-tier availability, per brief section 12's explicit "compare current free tiers and prices before choosing." Groq and Gemini both have genuine $0 tiers; Groq was picked for its higher free daily request cap (~14,400/day vs. Gemini's ~1,000-1,500/day) and no data-training caveat on free-tier prompts. OpenAI and Claude have no free tier at all — ruled out given the brief's "free tiers only" budget rule (section 4), even though both are cheap enough per-token at this volume.

## What's new

```
supabase/
├── phase6-schema-updates.sql        Adds device_id to ai_resolutions + indexes (run once in SQL editor)
└── functions/
    └── ai-fallback/
        └── index.ts                Edge Function: cache check → rate limits → Groq call → cache write

src/
├── services/
│   ├── deviceId.ts                 Persists a random UUID (AsyncStorage) for per-device rate limiting
│   └── aiFallback/
│       ├── AiFallbackService.ts    Interface + AiFallbackResult/AiSuggestion types (the seam)
│       └── supabaseAiFallbackService.ts  Calls the Edge Function via supabase.functions.invoke
│
├── domain/
│   └── analyzeIngredients.ts       CHANGED: unmatchedCount (number) → unmatched (ParsedIngredient[])
│
├── navigation/
│   └── ScanFlow.tsx                CHANGED: resolves AI suggestions for analysis.unmatched after
│                                    scoring, in parallel, before rendering the result screen
│
└── features/result/
    ├── ResultScreen.tsx            CHANGED: takes an aiSuggestions prop
    └── components/
        └── FlaggedIngredientsList.tsx  CHANGED: renders AI suggestions separately, each marked
                                         "Unverified — AI suggestion, pending human review"
```

## Why the score can't be affected, structurally

Every AI suggestion the client sees comes back from the Edge Function as `severity: "unverified"` — not whatever severity Groq guessed. The guess itself (`suggestedSeverity: "high"|"moderate"|"low"|"none"`) is only ever written into `ai_resolutions.result_json` for later human review; the client-facing contract never carries it. `scoreConfig.severityDeductions.unverified` is `0`, so even if a bug elsewhere tried to score an AI suggestion, it couldn't move the number. This mirrors the same trust boundary Phase 4 built with RLS (the app can only read `verified` additives) — here it's enforced by the Edge Function's response shape instead of a database policy, because `ai_resolutions` has no public read policy at all.

## Request flow

```
ScanFlow (after analyzeIngredients returns `unmatched: ParsedIngredient[]`)
        │
        │ Promise.all(unmatched.map(i => aiFallbackService.resolve(i)))
        ▼
supabaseAiFallbackService.resolve({ normalizedName, eNumber })
        │
        │ deviceId = getDeviceId()  (persisted UUID, generated once per install)
        │ supabase.functions.invoke('ai-fallback', { body: { normalizedName, eNumber, deviceId } })
        ▼
Edge Function (supabase/functions/ai-fallback/index.ts)
        │
        ├─ AI_FALLBACK_ENABLED === "false"?  → { status: "disabled" }              (kill switch)
        ├─ cached row for normalized_name?   → same concern-check as below, no Groq call
        ├─ global count today >= daily cap?  → { status: "rate_limited" }          (default 100/day)
        ├─ device count today >= per-device cap? → { status: "rate_limited" }      (default 20/day)
        │
        ├─ call Groq (llama-3.1-8b-instant, JSON mode)
        ├─ insert into ai_resolutions (review_status: 'pending_review', device_id)
        │
        └─ isLikelyAdditiveOfConcern && suggestedSeverity !== "none"?
              yes → { status: "ok", canonicalName, severity: "unverified", summary: reasoning }
              no  → { status: "not_flagged" }
```

`ScanFlow` collects every `status: "ok"` result into `aiSuggestions: AiSuggestion[]` and passes it to `ResultScreen` alongside the existing `analysis`. `FlaggedIngredientsList` renders verified `flagged` entries first, then `aiSuggestions` (visually identical row, `unverified`-grey dot, extra "pending human review" caption), then the `unmatchedCount` line — which still counts *every* originally-unmatched ingredient regardless of what the AI said, since none of them are in the curated database either way.

## Cost controls actually implemented (brief section 11)

- **Caching**: keyed on `normalized_name` — the same ingredient (e.g. "titanium dioxide") is never re-sent to Groq once any user has triggered a resolution for it.
- **Global daily cap**: `AI_FALLBACK_DAILY_CAP` secret (default 100), checked before every fresh Groq call.
- **Per-device daily cap**: `AI_FALLBACK_PER_DEVICE_DAILY_CAP` secret (default 20), keyed on the persisted `device_id`.
- **Kill switch**: `AI_FALLBACK_ENABLED=false` secret disables the whole feature without a deploy — `npx supabase secrets set AI_FALLBACK_ENABLED=false`.
- **Groq itself is free-tier** (chosen specifically for this — see decisions.md) — the caps above exist to stay within Groq's own rate limits and to avoid one runaway client burning through them for everyone.

## Not yet done

- The AI's own severity guess (`high`/`moderate`/`low`) sits in `ai_resolutions.result_json`, unreviewed. There's no dashboard/tool yet for the developer to review and promote a resolution into the real `additives` table — that's manual SQL against `ai_resolutions` for now.
- No UI surfaces *why* something is unmatched vs. AI-flagged-as-fine vs. rate-limited — the app currently only distinguishes "flagged" from "not shown," silently. Not a brief requirement, but worth revisiting if it causes confusion.
