# Phase 7 architecture: scan history + UI polish

Phase 7 covers the brief's section 10 item 7 — "scan history, score dial, flag cards, disclaimers, attribution" — plus the section 9 requirement that had no implementation yet: **a source name and link on every flag**.

## What's new

```
src/
├── ui/
│   └── theme.ts                      Shared colours + band/severity labels (presentation only)
│
├── components/
│   └── Disclaimer.tsx                "For information only. Not medical advice." + scope caveat
│
├── services/scanHistory/
│   ├── ScanHistoryService.ts         Interface + ScanHistoryEntry/NewScanHistoryEntry (the seam)
│   ├── sqliteScanHistoryService.ts   expo-sqlite implementation (table creation + queries)
│   ├── scanHistoryRow.ts             Pure snake_case row → entry mapper (unit-tested)
│   └── index.ts
│
├── features/history/
│   ├── HistoryScreen.tsx             Loads, lists, and clears saved scans
│   ├── formatScanDate.ts             "Today 14:32" / "Yesterday 09:05" / "3 Sep 2026" (unit-tested)
│   └── components/HistoryRow.tsx     Score bubble + product name + date/flag count
│
├── features/scanner/
│   ├── ScannerScreen.tsx             CHANGED: new onOpenHistory prop
│   └── components/HistoryButton.tsx  Floating "History" pill over the camera preview
│
├── features/result/
│   ├── ResultScreen.tsx              CHANGED: Disclaimer, "Flagged ingredients" heading, grouped actions
│   └── components/
│       ├── ScoreDial.tsx             SVG ring dial (react-native-svg)
│       ├── ScoreSummary.tsx          CHANGED: dial + band pill + "listed ingredients only" caption
│       ├── FlagCard.tsx              One flagged ingredient as a card (severity stripe + pill + footer slot)
│       ├── SourceLinks.tsx           Citation lines with a tappable "View source" link
│       └── FlaggedIngredientsList.tsx CHANGED: composes FlagCard for both DB flags and AI suggestions
│
├── domain/additives/
│   ├── types.ts                      CHANGED: AdditiveEntry gains sources: AdditiveSource[]
│   ├── supabaseAdditiveDatabase.ts   CHANGED: joins additive_sources in the same single fetch
│   └── mockAdditiveDatabase.ts       CHANGED: fixtures carry the same citations as seed.sql
│
└── navigation/ScanFlow.tsx           CHANGED: 'history' screen, records every scored scan
```

New native dependencies: **expo-sqlite** and **react-native-svg** (`npx expo install`). Both are native modules, so the dev client / APK must be rebuilt before Phase 7 runs on a device — JS-only reload is not enough.

## Scan history: why SQLite and why one row per barcode

The brief (section 7) specifies `expo-sqlite` for local storage, and history is the single v1 extra feature (section 3). `AsyncStorage` was already in the project from Phase 6's device ID and would have avoided a rebuild, but it stores one blob per key — no ordering, no `LIMIT`, and a full read/rewrite on every scan. SQLite gives `ORDER BY scanned_at DESC LIMIT ?` for free and leaves room for the `product_cache` table the pipeline diagram wants later.

```
scan_history(id, barcode, product_name, score, band, flagged_count, scanned_at)
   index on scanned_at DESC
```

`save()` deletes any existing row with the same barcode inside a `withTransactionAsync`, then inserts — so re-scanning a product moves it to the top instead of stacking duplicates. `scannedAt` is epoch **milliseconds as an INTEGER**, not a date string, so ordering never depends on locale or format.

The database handle is memoised as a *promise*, not a resolved handle:

```ts
let database: Promise<SQLite.SQLiteDatabase> | null = null;
function getDatabase() { database ??= openDatabase(); return database; }
```

If two calls race at startup (a scan finishing while the History screen loads), both await the same open + `CREATE TABLE IF NOT EXISTS` instead of opening the file twice.

### What a history entry deliberately does *not* store

No ingredient text, no flagged-additive list, no AI suggestions. Tapping a row re-runs `handleScanned(entry.barcode)` — the normal lookup flow — which also refreshes the stored entry. That keeps the stored score from going stale relative to a growing additive database: a cached result screen from before an additive was verified would show a score the current database would no longer produce. The cost is that history browsing needs a network call; acceptable because the alternative is showing users a number the app can no longer justify.

Saving is fire-and-forget by design (`recordScan` swallows its own errors): history is a convenience, and a failed SQLite write must never turn a successful scan into an error screen.

## Sources on flags (brief section 9)

Until now `AdditiveEntry` carried `severity` and `summary` but no citation, even though `additive_sources` has been in the schema since Phase 4 and the RLS policy "Public can read sources of verified additives" already allowed the read. `supabaseAdditiveDatabase` now pulls them in the same single `select` it already used for aliases, so there's still exactly one network round trip per session and no extra query per ingredient:

```ts
.select(
  'id, canonical_name, e_number, severity, summary, additive_aliases(alias), ' +
    'additive_sources(source_name, source_url, classification_text)'
)
```

`SourceLinks` renders `IARC — IARC Group 2B  View source`, where "View source" calls `Linking.openURL`. A flag with an empty `sources` array renders "No source recorded yet for this entry." rather than silently nothing — the brief's rule is "no source means no entry," so a sourceless flag should look wrong on screen, not blend in.

## Trust boundary, unchanged

AI suggestions still render through the same `FlagCard` as verified flags but with `severity="unverified"` (grey stripe, "Unverified" pill) and a footer reading "Unverified — AI suggestion, pending human review. Does not affect the score." Sharing the card component is presentation reuse only; the severity value still comes from the Edge Function's fixed `unverified` contract (Phase 6), and `scoreConfig.severityDeductions.unverified` is still `0`.

## Score dial

`ScoreDial` draws two concentric `<Circle>` elements: a grey track and a coloured arc whose `strokeDasharray` is `${filled} ${circumference - filled}`, with `rotation={-90}` around the centre so the arc starts at 12 o'clock. Score is clamped to 0–100 before use, so a future config change that could produce an out-of-range value can't draw an arc longer than the circle. No animation library and no layout-based ring hack — one SVG element per ring.

## Not done in this phase

- **Privacy policy and Play data-safety form** (brief section 9) — those belong to release prep (phases 8–9), not UI polish.
- **`product_cache`** — the pipeline diagram's "local cache hit?" step still isn't implemented; every scan hits Open Food Facts. The SQLite plumbing now exists to add it cheaply.
- **"How is this calculated?"** explainer — already tracked as v2 roadmap item 1; the dial makes the number prettier, not more explained.
