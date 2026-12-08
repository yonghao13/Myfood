# Issue log

Running record of problems hit during development, what was tried, and what was decided. Distinct from [decisions.md](./decisions.md), which records one-time upfront decisions made before Phase 1 started — this log covers ongoing troubleshooting for the life of the project.

---

## 2026-09-20 — Expo Go showed no QR code / couldn't connect

**Issue:** After scaffolding the project and running `npm start`, the terminal didn't show a scannable QR code, and Expo Go on the phone got stuck loading with `Uncaught Error: java.io.IOException: failed to download remote update`.

**Investigation:** This error typically means the phone can't reach the dev server over the network. Confirmed phone and computer were on the same Wi-Fi. Developer noted **Cloudflare WARP** (a company-managed Zero Trust VPN profile, tied to the `hata.io` work account) was active — WARP routes/filters traffic in a way that breaks local LAN discovery between devices on the same Wi-Fi.

**Decision:** Keep WARP on (don't disable a company-managed security profile). Use Expo's `--tunnel` mode instead, which routes through a relay server rather than relying on LAN. Required installing `@expo/ngrok` — global install (`npm i -g`) didn't get picked up by Expo's module resolution on Windows, so installed it as a local devDependency instead, which worked.

**Result:** Tunnel connected successfully; MyFood loaded in Expo Go.

---

## 2026-09-21 — Expo tunnel mode started failing again

**Issue:** The next day, `npx expo start --tunnel` failed outright with `CommandError: failed to start tunnel / remote gone away`.

**Investigation:**
- Checked ngrok's status page — no reported outages, so not a general service problem.
- Researched the exact error against Expo's GitHub issues: Expo's own maintainers confirmed their **shared/free bundled ngrok tunnel is currently rate-limited due to abuse**, and recommend using your own ngrok account instead of the shared one.
- Set up a personal ngrok account and authtoken (`$env:NGROK_AUTHTOKEN`), retried — got a *different* error this time: `TypeError: Cannot read properties of undefined (reading 'body')`, then on a later retry, the original `remote gone away` error came back even with the authtoken set.
- This pattern (still failing after switching to an authenticated account) points toward something actively blocking the tunnel handshake at the network level, rather than rate-limiting — most likely **Cloudflare WARP's Zero Trust Gateway policy** blocking tunneling/proxy tools as a security category, the same root cause as the previous day's LAN issue.

**Open question:** Not yet confirmed whether the ngrok authtoken was actually applied in the failing attempt (env var only persists for the terminal session it was set in) — still needs verification before concluding WARP is definitely the blocker again.

**Decision so far:** Do not disable WARP to test, since it's a company-managed profile — confirmed with the developer that disabling it risks violating company device policy and may not even be permitted without admin rights. Considered a USB/`adb reverse` connection instead (bypasses Wi-Fi/VPN entirely), but that needs installing Android platform-tools, not currently installed, possibly needing IT approval.

**Resolution:** Tunnel mode started working again on its own shortly after, without changing anything further (no confirmed WARP block, no USB setup needed). Consistent with Expo's own explanation that the shared tunnel service is intermittently rate-limited rather than categorically blocked — retrying later worked. If tunnel mode becomes unreliable again, next things to try in order: (1) confirm `$env:NGROK_AUTHTOKEN` is actually set in the active terminal session, (2) USB/`adb reverse` as a VPN-independent fallback.

---

## 2026-09-21 — "No ingredient" shown after scanning a real product

**Issue:** Scanning a real product barcode showed the product name correctly, but no ingredients — the fallback text "No ingredient text available for this product" appeared instead.

**Investigation:** Confirmed this is Open Food Facts genuinely lacking `ingredients_text` data for that product (a common gap in the crowdsourced database), not a code bug — the API call and rendering logic were both working as intended.

**Decision:** No fix needed. This is the expected "no ingredient text" branch of the scan pipeline (brief section 5) — the real fix is Phase 5's OCR fallback (photograph the label), not yet built. Noted here so it isn't re-investigated as a bug later.

**Aside:** During this session the developer manually restructured Phase 2's files from a flat `src/api` + `src/screens` layout into `src/features/{scanner,result}`, `src/services/productLookup` (with a `ProductLookupService` interface), and `src/navigation`. Confirmed intentional; lint and `tsc --noEmit` both pass on the new structure. Going forward, new code should follow this features/services/navigation layout rather than the flatter one from the initial Phase 2 commit.

---

## 2026-09-21 — Ingredient text mixed French and English

**Issue:** After Phase 3 was wired in, the developer scanned a product whose Open Food Facts page shows both French and English ingredient text, but wasn't sure which one our app was using or whether that was correct — the project brief scopes v1 to English-only.

**Investigation:** Confirmed Open Food Facts exposes per-language fields (`ingredients_text_en`, `ingredients_text_fr`, etc.) in addition to the generic `ingredients_text` field, which reflects whatever language the product's main entry was contributed in and can be a different language (or occasionally mixed) for bilingual-label products.

**Decision:** Request `ingredients_text_en` explicitly from the API and prefer it, falling back to the generic `ingredients_text` field only when no English version exists (better than showing nothing, at the cost of possibly getting non-English text the parser can't handle well — an accepted v1 limitation). Implemented in `openFoodFactsLookupService.ts`.

**Follow-up:** For one real product ("Rice Crackers", barcode 4710144101216), `ingredients_text_en` itself still contained the full bilingual English+French label text as one raw blob — a source data-quality issue in Open Food Facts for that entry, not fixable client-side. Confirmed this doesn't pollute scoring: `extractIngredientsSection`'s stop-word logic (`Contains:`) already truncates before the French section starts, since French "Contient:"/"Ingrédients:" don't match our English stop/label patterns. The raw text is still shown to the user verbatim by design (`ProductDetails` displays the untouched field so it can be compared against what got parsed).

**Real bug found while tracing this case:** MSG ("Monosodium glu - tamate") was present in that same label but wasn't flagged — a stray hyphen (a line-wrap artifact) broke the word into "glu - tamate", so it didn't match the "monosodium glutamate" alias. Separately noticed `splitIngredientTokens` only tracked round parentheses `(...)`, not the square brackets `[...]` this same label used for sub-ingredients (`Sugars [sugar, glucose (sulphites)]`).

**Fix:** Added a normalization step collapsing a space-wrapped hyphen between letters (e.g. "glu - tamate" → "glutamate") without touching real hyphenated words like "sugar-free" (no surrounding spaces). Extended `splitIngredientTokens` to track bracket depth for both `()` and `[]`. Added unit tests for both, plus an end-to-end `analyzeIngredients` test using this exact real label. All 33 tests pass.

**Technical detail:**

1. `mockAdditiveDatabase.findByName` matches by exact equality or `.includes()` substring against each additive's alias list — e.g. `normalizedName.includes('monosodium glutamate')`. The token's `normalizedName` for this ingredient was `"salt monosodium glu - tamate."` (lowercased, whitespace-collapsed), which does **not** contain the substring `"monosodium glutamate"` because of the `" - "` in the middle — so `.includes()` returned `false` and the ingredient fell through to `unmatchedCount` instead of `flagged`.
2. Fix, in `normalizeIngredientToken.ts` — added a regex-based collapse step run before lowercasing:
   ```ts
   const WRAPPED_HYPHEN_PATTERN = /([a-z])\s+-\s+([a-z])/gi;
   // "glu - tamate" -> "glutamate" (requires whitespace on both sides of the hyphen,
   // so "sugar-free" — no spaces — is left alone)
   const normalizedName = rawText
     .replace(PERCENTAGE_PATTERN, ' ')
     .replace(WRAPPED_HYPHEN_PATTERN, '$1$2')
     .toLowerCase()...
   ```
   The regex only touches the `" - "` between `glu` and `tamate`, joining them into `glutamate` (the surrounding space before `monosodium` is untouched), so `normalizedName` becomes `"...salt monosodium glutamate."` — which *does* contain the alias substring `"monosodium glutamate"`. Match succeeds.
3. Separately, `splitIngredientTokens` only incremented/decremented a `depth` counter on `(`/`)`. The label's `Sugars [sugar, glucose (sulphites)]` uses square brackets for a sub-list — the comma inside `[...]` was at round-paren depth 0, so it got treated as a top-level split point, incorrectly breaking `[sugar, glucose (sulphites)]` into two tokens. Fixed by tracking both bracket kinds:
   ```ts
   const OPENERS: Record<string, true> = { '(': true, '[': true };
   const CLOSERS: Record<string, true> = { ')': true, ']': true };
   // depth += 1 on OPENERS[char], depth -= 1 on CLOSERS[char] — was '(' / ')' only
   ```

---

## 2026-09-21 — Display still showed "glu-tamate", and asked for comma-separated items

**Issue:** After the hyphen fix above, the developer noticed the *display* still showed "Monosodium glu - tamate" verbatim, and asked for the main ingredients list to read as comma-separated items instead of one dense paragraph.

**Root cause:** The hyphen fix only lived in `normalizeIngredientToken.ts`, which feeds the *scoring* pipeline. `ProductDetails`/`IngredientsText` intentionally show the raw `ingredientsText` string untouched, so the display never got that fix.

**Fix:**
- Extracted the hyphen-collapse regex out of `normalizeIngredientToken.ts` into a shared `domain/ingredients/collapseLineWrapHyphens.ts`, used by both the scoring pipeline and the display formatter, so the two can't drift apart again.
- Added `features/result/formatIngredientItems.ts`: splits the plain (unlabeled) ingredients section into items via `splitIngredientTokens` (respecting parens/brackets) and applies the hyphen fix to each.
- `IngredientsText.tsx` now renders the unlabeled main-ingredients section as one item per line with a trailing comma (last item has none); labeled sections (Contains:/May Contain:/French) stay as single paragraphs. Added `isLabeledSection` to `splitLabelSections.ts` to tell the two apart.
- 42 tests pass.

**Technical detail:**

Before: `IngredientsText.tsx` rendered `splitLabelSections(ingredientsText)` sections as-is — plain strings straight from the raw API field, so `"Monosodium glu - tamate"` reached the screen unmodified, and each section rendered as one `<Text>` blob (no per-ingredient commas/line breaks), since `splitLabelSections` only breaks at `Contains:`/`May Contain:`/`Ingrédients:` etc., not at every comma.

After, two new pieces:
```ts
// domain/ingredients/collapseLineWrapHyphens.ts — pulled out of normalizeIngredientToken.ts
// so scoring and display both call the exact same fix instead of two copies drifting apart
export function collapseLineWrapHyphens(text: string): string {
  return text.replace(/([a-z])\s+-\s+([a-z])/gi, '$1$2');
}

// features/result/formatIngredientItems.ts — splits ONLY the unlabeled main-ingredients
// section (not Contains:/French, which have no reliable comma structure) into items
export function formatIngredientItems(sectionText: string): string[] {
  return splitIngredientTokens(sectionText)      // same paren/bracket-aware splitter as scoring
    .map((token) => collapseLineWrapHyphens(token))
    .filter((token) => token.length > 0);
}
```
`IngredientsText.tsx` then branches per section using `isLabeledSection(section)` (checks whether the section text starts with one of the marker keywords): labeled sections render as one `<Text>` as before; the unlabeled section maps `formatIngredientItems(section)` to one `<Text>` per item, appending `,` to every item except the last (`itemIndex < items.length - 1 ? ',' : ''`).

---

## 2026-09-21 — Phase 4: `.env` not actually gitignored, and Supabase URL had a path suffix

**Issue 1:** After creating a Supabase project, the developer added an `.env` file with real credentials. `git status` showed it as untracked-but-not-ignored — about to be swept into a commit by `git add -A`.

**Root cause:** `.gitignore` only had `.env*.local`, which requires the filename to *end* in `.local`. Plain `.env` doesn't match that glob at all, so it was never actually protected despite looking like a standard "env file" ignore rule.

**Fix:**
```diff
 # local env files
+.env
 .env*.local
```
Unstaged the file (`git restore --staged .env`) before committing the gitignore fix, so it never entered history. No real secret was exposed — the file was still empty at that point.

**Issue 2:** The `EXPO_PUBLIC_SUPABASE_URL` value the developer pasted in was `https://<ref>.supabase.co/rest/v1/`, not the bare project URL.

**Root cause:** `@supabase/supabase-js`'s `createClient(url, key)` expects the plain origin and appends `/rest/v1`, `/auth/v1`, etc. itself. Passing a URL that already has `/rest/v1/` on it would make every request hit a doubled path like `.../rest/v1/rest/v1/additives`. This likely happened because the Supabase dashboard shows a `/rest/v1/` example URL right next to the plain "Project URL" field.

**Fix:** Corrected the `.env` value directly, and added a defensive normalization to `supabaseClient.ts` so a future re-copy-paste mistake doesn't silently break every request:
```ts
const supabaseUrl = rawSupabaseUrl.replace(/\/(rest|auth|storage)\/v1\/?$/, '').replace(/\/+$/, '');
```
Verified the fix by hitting the REST API directly with the anon key: `score_config` (public read policy) returned the seeded row, and `additives` correctly returned `[]` (RLS blocking the 8 `pending_review` rows from anon reads, as designed) — confirming both connectivity and RLS were working before wiring the app over.

---

## 2026-09-21 — Phase 6: EAS build failed on "Install dependencies", then Jest broke locally

**Issue 1:** First `eas build --profile development` for the OCR dev client failed with "Unknown error. See logs of the Install dependencies build phase."

**Root cause:** Installing `expo-dev-client` locally had surfaced an `ERESOLVE`/peer-dependency warning (`react-shallow-renderer` wanting React ^16-18, but the project is on React 19.2.3) that `npm install` locally just warned about and continued past. EAS Build's cloud install step is stricter and treated the same conflict as fatal.

**Fix:** Added `.npmrc` with `legacy-peer-deps=true` so the cloud install behaves like the local one (warn, don't fail). Confirmed by re-running the build — it completed successfully afterward.

**Issue 2:** After installing `@react-native-async-storage/async-storage` and `expo-crypto` for Phase 6's device-ID persistence, `npx jest` failed outright: `"The React Native Jest preset that jest-expo relies on has moved to a separate package."`

**Root cause:** Installing `@react-native/jest-preset` (as the error suggested) via `npx expo install ... --dev` pulled `[email protected]`, but the project's `react-native` is `0.86.3` — a minor-version mismatch. The newer preset's setup script expects a `node_modules/react-native/src/setup-env.js` file that doesn't exist in 0.86.3's package layout, so every test suite failed at the configuration step before running a single test.

**Fix:** Pinned the exact matching version instead of letting npm resolve a newer one:
```
npm install --save-dev "@react-native/jest-preset@0.86.3"
```
42 tests pass again. Lesson: `@react-native/*` packages need to match the installed `react-native` version exactly, not just satisfy a semver range — `expo install` doesn't manage this particular package's version pinning the way it does Expo SDK packages.

---

## 2026-09-21 - Phase 7: lint blocked the history load effect, and RN 0.86 types dropped `absoluteFillObject`

**Issue 1:** `HistoryScreen` loaded saved scans with the conventional `useCallback` + `useEffect(() => { load(); }, [load])` pattern. `expo lint` failed with `react-hooks/set-state-in-effect`: "Calling setState synchronously within an effect can trigger cascading renders."

**Root cause:** The rule follows the call, not just the effect body. `load` was an `async` function whose body contained `setState({ status: 'ready', entries })`, so calling it directly from the effect counted as a synchronous setState in the effect even though the state write actually happens after an `await`. React 19's compiler-aligned lint rules treat any directly-invoked function containing setState as setState-in-effect.

**Fix:** Kept the effect (reading device SQLite genuinely is external-system synchronisation) but moved the state writes into promise callbacks, and added cancellation so a slow read can't write state after the screen unmounts:
```ts
useEffect(() => {
  let cancelled = false;
  historyService.list().then(
    (entries) => { if (!cancelled) setState({ status: 'ready', entries }); },
    () => { if (!cancelled) setState({ status: 'error' }); }
  );
  return () => { cancelled = true; };
}, [historyService]);
```

**Issue 2:** `ScoreDial` centred its score text with the long-standing idiom `...StyleSheet.absoluteFillObject`. `tsc --noEmit` failed: `Property 'absoluteFillObject' does not exist on type 'typeof StyleSheet'. Did you mean 'absoluteFill'?`

**Root cause:** React Native 0.86's bundled types expose `absoluteFill` (a registered style ID) but not the plain-object `absoluteFillObject` this project's type resolution sees, so spreading it into a `StyleSheet.create` object doesn't typecheck.

**Fix:** Wrote the four edges explicitly rather than casting around the type:
```ts
center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
```

**Issue 3 (minor, expected):** Adding `sources: AdditiveSource[]` as a required field on `AdditiveEntry` broke three fixtures in `computeScore.test.ts` with TS2741. Deliberate - making it required (rather than optional) means any future additive source that forgets citations fails at compile time, which is the behaviour the brief's "no source means no entry" rule wants. Fixtures got `sources: []`.

---

## 2026-09-21 - Phase 8: the preview APK would have shipped with no database, and one drafted additive had to be deleted after reading its source

**Issue 1:** The `preview` build profile in `eas.json` was ready to produce a tester APK that installs and scans fine but flags nothing on every product.

**Root cause:** `supabaseClient.ts` reads `process.env.EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`, which Expo inlines **at bundle time**. Development builds bundle on the developer's machine via Metro, which loads `.env`, so those values have always been present in testing. A `preview` build bundles on EAS servers, where `.env` does not exist - it is gitignored (see the Phase 4 entry above, where that gitignore was deliberately fixed). Both variables would inline as `undefined`, `createClient` would build a client pointing at nothing, `fetchVerifiedAdditives()` would reject, and `analyzeIngredients` would match zero ingredients. Result: score 100, "No flagged ingredients found", no error shown - silent wrongness, which is the exact failure mode the brief's #1 priority (trust/accuracy) is meant to rule out.

**Fix:** Declared the environment on the profile so EAS injects server-stored values at build time, and made the APK output explicit rather than inherited from `distribution: internal`:
```diff
 "preview": {
-  "distribution": "internal"
+  "distribution": "internal",
+  "environment": "preview",
+  "android": { "buildType": "apk" }
 },
```
Values are set once with `eas env:set --name EXPO_PUBLIC_SUPABASE_URL --value ... --environment preview --visibility plaintext` (anon key as `sensitive`). Documented in `docs/apk-testing.md`, including the check (`eas env:list --environment preview`) to run before building. Not committed to git: `EXPO_PUBLIC_` values end up in the client bundle regardless, but the repo should not carry them.

**Issue 2 (data, not code):** Sodium aluminium phosphate (E541) was drafted as a "moderate" entry on the assumption that aluminium-containing additives exceed EFSA's tolerable weekly intake. Reading the actual source contradicted it.

**Root cause:** The TWI-exceedance finding applies to sodium aluminium **silicate** (E554, EFSA 2020: up to 2.13 mg/kg bw/week at P95 for children against a 1 mg/kg bw/week TWI), not to E541. EFSA's 2018 re-evaluation of E541 concludes the opposite - "of no safety concern in the current authorised uses and use levels" - because it is permitted in only a few products and exposure is near zero. Two similar-looking aluminium additives, opposite conclusions.

**Fix:** Dropped E541 from `seed-phase8.sql` entirely and added E554 with the EFSA 2020 citation. Recorded in `docs/phase8-architecture.md` so the entry does not get "helpfully" re-added later. Same discipline applied to carmine (E120): the FDA guidance cited requires declaration by name but does not state an allergy rationale, so the entry's summary claims only the labelling requirement.

**Issue 3 (constraint worth remembering):** Aliases in the seed file are limited by the matcher. `supabaseAdditiveDatabase.findByName` matches when `normalizedName.includes(alias)`, so short aliases are false-positive generators - `ADA` for azodicarbonamide and `BVO` for brominated vegetable oil were left out on purpose. Any future alias shorter than about four characters needs the same scrutiny; a bad alias silently mis-flags unrelated products, which is worse than a missing match.

