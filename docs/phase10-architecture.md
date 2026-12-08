# Phase 10 — Design handoff restyle ("Organic")

Scope: presentation layer only, applying the MyFood design handoff (`design_handoff_myfood/`:
screens 1a–5a + the Organic design system). No change to `src/domain`, `src/services`,
`supabase/`, scoring, parsing or lookup. 55 tests pass (49 existing + 6 new).

Builds on Phase 9's layering (`docs/phase9-architecture.md` §1), which is unchanged. Phase 9's
§2 token table (blue accent, grey neutrals) is **superseded** by §1 below.

---

## 1. Tokens — `src/ui/theme.ts`

| Group | Now |
|---|---|
| `palette` | Cream ground `background #f5ead8`, sand `surface #ebddc5`, cream `surfaceRaised #fffaf0`; terracotta `accent #c67139` with `primary #8c491a` (accent-700) for buttons/links/wordmark; sage `sage #7a8a5e` ramp for secondary actions and checkmarks; warm text ramp `text → textBody → textMuted → textFaint → textSubtle`; camera chrome tokens (`cameraBackground`, `cameraControl`, `onCamera`, …) kept separate because the camera is deliberately not themed |
| severity | `low` is now `#a9762f` (ochre) and `unverified` `#8f8575`, per the handoff. `*Soft` tokens are gone — tints come from `tint(hex, amount)`, the handoff's `color-mix(…, white)` |
| `fonts` | `Caprasimo_400Regular` (wordmark only) + Figtree 400/600/700/800. Each weight is its own family because Android does not map `fontWeight` onto a custom family; type tokens name a family instead of setting `fontWeight` |
| `type` | `wordmark · scoreNumber · heading · title · bodyLarge · body · bodyStrong · bodySmall · label · caption · captionSmall · footnote · overline · kicker · pill` |
| `radii` | `sm 8 · md 16 · lg 20 · xl 24 · xxl 28 · pill 999` — the handoff over-rounds everything |
| `shadows` | `sm`, `md` — ink-tinted, for primary buttons and explainer cards |
| `spacing.screen` | `18`, the page margin every handoff screen uses |

The `colors` alias from Phase 9 was removed (no remaining imports).

## 2. Fonts

`@expo-google-fonts/caprasimo` and `@expo-google-fonts/figtree` are JS packages whose TTFs are
bundled assets. `expo-font` was already a transitive dependency of `expo` (so its native module
is in the existing build); it is now a direct dependency so it can be imported. `App.tsx` gates
`ScanFlow` on `useFonts`, and a load error falls through to the system font rather than
blocking. Imports use per-weight subpaths so only the 5 used weights ship (~200 KB).

`expo install` added `"expo-font"` to the `app.json` plugin list. With no options it embeds
nothing natively. **Not yet verified on the preview APK** — if fonts fail to load there, the
app still runs on the system font.

## 3. New shared pieces

| File | What |
|---|---|
| `src/ui/icons.tsx` | Lucide-style icons transcribed from the handoff SVGs, drawn with `react-native-svg` (already a dependency). Replaces every text glyph (`←`, `›`, `▾`) |
| `ui/components/IconButton` | Round borderless control (back, history), 48dp touch target via `hitSlop` |
| `ui/components/StateMessage` | Centred icon + message + detail + optional action: not-in-DB, lookup failed, no ingredients, empty/failed history |
| `ui/components/ConfirmDialog` | Themed core `Modal`; used for "Clear history?" |
| `ui/components/Spinner` | Quarter-arc accent ring on a neutral track, core `Animated` |
| `components/camera/useCameraAccess` | Raises the native permission dialog immediately (handoff: no custom screen first). `CameraPermissionPrompt` now appears only after a decline — still needed because once `canAskAgain` is false it is the only route to settings |
| `scanner/components/ManualBarcodeDialog` | New: "Can't scan it? Enter the barcode manually" from 3a. 6–14 digits, feeds the same `onScanned` path |
| `history/formatRelativeScanTime` (+ test) | "Just now / 25m ago / 2h ago / Yesterday / 3 days ago / date", calendar-day based |
| `home/components/HomeHeader`, `RecentScanRow` | 1a header and ringed-badge recent rows |
| `result/components/ProductTitle` | Name (italic when unnamed) + barcode caption |
| `scoreInfo/components/WorkedExample` | The 4a sum, **computed from `ScoreConfig`** so it can't drift from the arithmetic |

Changed contracts: `AppButton` gained `sage` variant and `compact` size, and `leading` is now a
function receiving the label colour; `Card` gained `tone` and `elevated`; `Pill` fill `soft` →
`tint`; `ScreenHeader` lost `subtitle`/`bordered`; `SectionHeader` lost `count`/action;
`Notice` takes `ReactNode` children and lost `title` (tones: `info · success · warning · error`);
`Collapsible` lost `hint`; `Disclaimer` lost `onExplainScore`; `LoadingScreen` lost `title`,
gained `detail`.

## 4. Screen by screen

- **Home — direction 1a (thumb dock).** Wordmark + history icon; first launch shows the "Why
  trust MyFood" card, returning shows up to 3 recent scans. Both scan actions and the two-line
  legal footnote are pinned at the bottom. 1b was not built.
- **Result (2a).** Header "Result" + "From photo" tag for OCR. Order: dial → product → collapsed
  ingredients → coverage → flagged cards → disclaimer + ODbL. The three no-score states render a
  `StateMessage` in the dial's place with state-specific footer actions (Try again / Photograph
  the label / Scan again). Disclaimer hidden on lookup failure, per the handoff.
- **Scan & capture (3a).** Close + torch only (the History shortcut is gone — history is reached
  from home). Corner-bracket viewfinder, 260×150 barcode / 240×320 photo, scaled down on narrow
  screens; brackets turn green on a read. White 70dp shutter in photo mode.
- **Analyzing (3a).** Cream page, spinner, current stage as the headline ("Checking each
  ingredient…"), monospace barcode, "Step n of 3", Cancel. `ScanFlow`'s loading state now carries
  `barcode` for this.
- **Explainer (4a).** Deductions card, worked example, "what the score doesn't cover", pinned
  "Got it".
- **History (5a).** Filled badge rows; centred loading/empty/failed states (failed has a local
  Try again); on-device note + "Clear history" → confirm dialog.

## 5. Deliberate deviations from the handoff

- **"How is this scored?" link under the dial.** The handoff marks the dial→explainer link "not
  yet wired". The dial is tappable, and a small link sits under it too, because a tappable dial
  alone is undiscoverable.
- **AI-unavailable notice kept.** Not in the handoff, but it's Phase 9's fix for "couldn't
  check" looking like "nothing found" (brief §9). Styled as a `warning` Notice.
- **Explainer drops the band legend and the version line.** Following the handoff; band
  thresholds are no longer explained anywhere in the UI.
- **Camera surround is dimmed** (`cameraDim`) so the white guide text reads over a live feed; the
  handoff mock has a static gradient instead of a preview.
- **Loading shows "Step n of 3".** Keeps Phase 9's reason for staged loading (the slow AI step
  must not look like a hang) inside the handoff's single-line layout.

## 6. Real safe-area insets (requires a new native build)

**Problem:** on phones with a three-button navigation bar, the bar covered the bottom actions.
**Cause:** `useSafeAreaPadding` returned a hard-coded Android bottom inset of `24`; a three-button
bar is 48dp. The constant existed because Phase 9 avoided a native dependency.
**Fix:** added `react-native-safe-area-context` (~5.7.0), wrapped the app in `SafeAreaProvider`
in `App.tsx`, and `useSafeAreaPadding` now returns `useSafeAreaInsets()`. No screen changed:
`Screen`, `CameraTopBar`, `CaptureControls` and the scanner's bottom link already took their
insets from the hook.

⚠ This is a native module. **The existing preview APK will crash on this JS** ("RNCSafeAreaProvider
not found") and must be replaced with a new EAS/dev build.

## 7. Leftovers

- `src/features/home/components/HomeHero.tsx` and `src/features/scoreInfo/components/BandLegend.tsx`
  are unused and should be deleted. `HomeHero` fails `tsc` (it references the removed
  `type.display`); nothing imports either.
- Not yet checked on a device: font rendering, the auto-raised permission dialog, and large
  system font sizes.
