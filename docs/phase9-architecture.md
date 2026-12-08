# Phase 9 — UI system rebuild (frontend only)

Scope: presentation layer only. No change to `src/domain`, `src/services`, `supabase/`, or any
scoring, parsing or lookup behaviour. All 49 existing tests pass unchanged.

The work follows the designer brief in `docs/design-brief-full-app.md`, sections 15 and 18.

---

## 1. Layering

```
App.tsx
└── src/navigation/ScanFlow.tsx        screen state machine + service wiring
    └── src/features/<feature>/        one screen each, composed only of…
        ├── components/                …feature-local pieces, and…
        └── ../../ui/components/       …the shared component vocabulary, styled only from…
            └── src/ui/theme.ts        …design tokens.
```

Three rules hold the decoupling:

1. **No component reads a raw colour, size, radius or gap.** Everything comes from
   `src/ui/theme.ts`. A restyle is a one-file change.
2. **Features never import each other's internals.** The one cross-feature dependency (home
   showing recent scans) goes through `src/features/history/index.ts`, the feature's public
   surface.
3. **Screens take data and callbacks, never navigation.** `ScanFlow` owns every transition; a
   screen is a pure function of props and can be rendered in isolation.

Service injection is unchanged — every screen that needs one takes it as an optional prop with
a production default, so a test can pass a fake.

## 2. Token layer — `src/ui/theme.ts`

| Group | Added |
|---|---|
| `palette` | `accent` `#0b63ce`, `accentPressed` `#094fa3`, `accentSoft` `#e6f4fe` (the launcher-icon blue), `accentBorder`; `surfaceSunken`, `borderStrong`; `scrim`/`scrimStrong`/`onScrim` for camera overlays; `*Soft` tints for each band |
| severity | **`low` now has its own colour** `#607d8b`, so it is no longer indistinguishable from `moderate`. Each severity also carries a `softColor`. |
| `spacing` | `xs 4 · sm 8 · md 12 · lg 16 · xl 24 · xxl 32` |
| `radii` | `sm 8 · md 12 · lg 16 · pill 999` |
| `type` | `display · title · heading · subheading · body · bodyStrong · label · caption · overline`, each carrying its own `lineHeight` so large system fonts don't clip |
| `HIT_SIZE` | `48` — the minimum interactive height, enforced by `AppButton`, `HistoryRow`, `Collapsible`, `CameraTopBar` |

`colors` is kept as an alias of `palette` so no existing import broke.

`src/ui/useSafeAreaPadding.ts` is the single place that knows about Android edge-to-edge
(mandatory from Expo SDK 54 onward). It deliberately uses only `StatusBar.currentHeight` from
RN core rather than `react-native-safe-area-context`, because a native dependency would
invalidate the preview APK. Swapping the implementation later changes no screen.

## 3. Shared components — `src/ui/components/`

| Component | Replaces | Notes |
|---|---|---|
| `AppButton` | platform `Button` | 4 variants (primary/secondary/ghost/danger), 2 sizes, real disabled and busy states, `minHeight: HIT_SIZE` |
| `Screen` | per-screen `ScrollView`/`View` | background, safe-area insets, header/body/footer split |
| `ScreenHeader` | nothing | title, subtitle, **back affordance at the top** |
| `StickyActionBar` | nothing | actions pinned outside the scroll |
| `SectionHeader` | ad-hoc `Text` | overline + count + optional text action |
| `Card` | `FlagCard`'s own box | optional left accent stripe |
| `Pill` | `FlagCard`'s severity pill, `ScoreSummary`'s badge | solid/soft/outline |
| `Notice` | `InfoMessage` | info/warning/error/muted tones, optional title and action |
| `Collapsible` | nothing | used to fold away the full ingredient list |

`src/components/camera/CameraGuide.tsx` and `CameraTopBar.tsx` are shared by both camera
screens; they differ only in frame aspect and wording.

## 4. Screen-by-screen

### New: `src/features/home/HomeScreen.tsx`
The app's entry point. One layout, two variants driven only by whether history is empty:
first launch shows `TrustPoints` (why the verdict can be trusted), a returning user sees
`RecentScans` (3 rows, via `useScanHistory`). Camera permission is now *earned* here — the
primary action explains what the camera is for before the system dialog appears.

### `ResultScreen` — hierarchy inverted
Old order: barcode → score → full ingredient text → flags → disclaimer → actions.

New order: **product name + barcode in a fixed header → score → coverage caveats → flags →
collapsed ingredient list → disclaimer → attribution**, with a sticky action bar.

- The raw barcode moved from the first line of the page to a header subtitle.
- The untruncated ingredient text moved into `IngredientsPanel` (a `Collapsible`) so a long
  label no longer buries the flags.
- `CoverageNotice` is new and carries the two honesty statements at real visual weight: how
  many ingredients the database didn't recognise, and — new — whether the AI check actually
  ran (see §5).
- The developer-facing "pending human review — see the issue tracker" line is gone from the
  user-facing build.
- The lookup-error state now has a **Try again** button.
- `ResultScreen` gained `source: 'barcode' | 'label'` and a nullable `barcode`, so a label-only
  scan started from the home screen renders correctly.

### `ScannerScreen`
- `CameraGuide` gives an aiming frame; everything outside it is dimmed.
- Successful read turns the frame green and shows "Barcode found" for 350 ms before handing
  off — previously there was no feedback of any kind.
- **Re-armable.** `BarcodeCameraView` no longer latches `hasScanned` internally; arming is a
  prop (`active`) the parent controls, with a ref guard against double-firing in one frame.
- Torch toggle and a back route to home in `CameraTopBar`.

### `LabelPhotoScreen`
Framing guide sized for a tall ingredient panel, `autofocus="on"` (soft photos are the main
cause of a silently wrong OCR read), torch, a proper shutter control, and an explicit
"processed on your phone" line.

> Still open: there is **no OCR text review step**. Whatever ML Kit reads still goes straight
> into scoring. This remains the highest-priority v2 item (`docs/v2-roadmap.md`); the framing
> guide reduces the failure rate but does not close the gap.

### `LoadingScreen` (new) replaces the bare spinner
Takes `title`, `steps[]` and `activeStep`. `ScanFlow` advances the stage through the three
known phases; stage 2 ("Checking each ingredient") is the slow one, since it is one network
round trip per unrecognised ingredient. The wait is now cancellable — see §6.

### `CameraPermissionPrompt`
Now a full screen, and it handles `permission.canAskAgain === false`. That state used to be an
unrecoverable dead end (the button silently did nothing because Android won't re-prompt); it
now explains why and offers `Linking.openSettings()`.

### `HistoryScreen`
Back affordance moved to the header. Clearing is a two-step inline confirmation instead of an
immediate irreversible wipe. Read failure offers a retry. The load moved into `useScanHistory`
so the home screen shares it.

### New: `src/features/scoreInfo/ScoreExplainerScreen.tsx`
"How is this score calculated?", reachable from the score summary and from every `Disclaimer`.
`DeductionTable` and `BandLegend` read `defaultScoreConfig` directly, so the explanation cannot
drift from the arithmetic the app performs. Reachable from anywhere: the screen state carries
`back: Screen`.

## 5. AI fallback: "couldn't check" vs "checked, nothing found"

`ScanFlow.resolveAiSuggestions` previously discarded every non-`flagged` status, so a hit
daily cap, a flipped kill switch, or a network failure rendered identically to a clean result.
It now returns `{ suggestions, unavailable }`, where `unavailable` is true if any ingredient
came back `disabled`, `rate_limited` or `error`. `ResultScreen` passes that to
`CoverageNotice`, which states it plainly. This is the brief's section 9 trust problem.

## 6. Cancellable waits

`ScanFlow` holds a `runId` ref. Each lookup takes a snapshot and checks `isCurrent(run)` before
every `setScreen`. Leaving a wait bumps the id, so a slow in-flight lookup resolves into
nothing instead of yanking the user onto a result page they walked away from. The network call
itself is not aborted — that would need `AbortSignal` plumbing through `ProductLookupService`,
which is a service-layer change and out of this phase's scope.

## 7. Known limitations of this phase

- **Label-only scans are not saved to history.** History is keyed on barcode and a label photo
  taken from the home screen has none. Scans that started from a barcode still save.
- **No haptic on a successful scan.** `Vibration` needs the `VIBRATE` manifest permission and
  `expo-haptics` is not installed; either means a new native build.
- **No animation.** Screen swaps and the score dial are still instant.
- **Large-font behaviour is reasoned about, not tested.** Every type token carries a line
  height and no text sits in a fixed-height box, but this has not been verified on a device at
  the largest system font setting.
- **Navigation is still full-screen swapping**, not tabs — see the recommendation below.

## 8. Navigation recommendation

Keep full-screen swapping. A bottom tab bar (Home / History) would mean adding a navigation
library and a native build, and it would sit uselessly over two camera screens and every
loading state. With a home screen as the entry point and a back affordance in every header, the
thing tabs were going to fix is already fixed. Revisit if a third top-level destination appears.

## 9. Files removed

Superseded and deleted in this phase:

- `src/components/InfoMessage.tsx` → `ui/components/Notice`
- `src/features/result/components/ProductDetails.tsx` → header + `IngredientsPanel`
- `src/features/result/components/ProductHeading.tsx` → `ScreenHeader`
- `src/features/result/components/OpenFoodFactsAttribution.tsx` → moved to `src/components/`
- `src/features/scanner/components/ScanHintOverlay.tsx` → `CameraGuide`
- `src/features/scanner/components/HistoryButton.tsx` → `CameraTopBar`
