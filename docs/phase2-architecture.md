# Phase 2 architecture: barcode scan → Open Food Facts lookup

Phase 2 added the first end-to-end flow: scan a barcode, look it up against Open Food
Facts, and show whatever ingredient text comes back. Scoring/flagging ingredients
against a severity database was explicitly deferred at this point — see
[phase3-architecture.md](./phase3-architecture.md) for how that was added.

## File structure (as of Phase 2)

```
App.tsx                                  Root component, mounts ScanFlow
index.ts                                 Expo entry point (registerRootComponent)

src/
├── navigation/
│   └── ScanFlow.tsx                     Owns screen state machine, wires everything together
│
├── features/
│   ├── scanner/
│   │   ├── ScannerScreen.tsx            Camera permission gate + scan UI
│   │   └── components/
│   │       ├── CameraPermissionPrompt.tsx
│   │       ├── BarcodeCameraView.tsx    Wraps expo-camera CameraView, emits one scan
│   │       └── ScanHintOverlay.tsx
│   │
│   └── result/
│       ├── ResultScreen.tsx             Renders success / not-found / error states
│       └── components/
│           ├── ProductDetails.tsx       Shows raw product name + ingredients text
│           └── OpenFoodFactsAttribution.tsx
│
├── services/
│   └── productLookup/
│       ├── ProductLookupService.ts      Interface + result type (the seam)
│       ├── openFoodFactsLookupService.ts Concrete implementation (fetch call)
│       └── index.ts                     Barrel export
│
├── domain/
│   ├── ingredients/                     Text-parsing pipeline (built, not yet called)
│   │   ├── types.ts                     ParsedIngredient
│   │   ├── parseIngredientList.ts       Orchestrates the 3 steps below
│   │   ├── extractIngredientsSection.ts Finds the "Ingredients: ..." substring
│   │   ├── splitIngredientTokens.ts     Comma-splits, respects parentheses
│   │   └── normalizeIngredientToken.ts  Lowercases, strips %, extracts E-numbers
│   │
│   └── additives/
│       └── types.ts                     AdditiveEntry + AdditiveDatabase interface only
│
└── components/                          Generic, feature-agnostic UI
    ├── LoadingIndicator.tsx
    └── InfoMessage.tsx
```

## Architecture

Four layers, each only depending on the one below it:

1. **navigation** — `ScanFlow` is the only stateful piece. It doesn't know about
   cameras or HTTP; it just holds a `screen` union (`scanning | loading | result`)
   and calls whatever `ProductLookupService` it's given.
2. **features** — `scanner` and `result` are self-contained folders: a screen plus
   the small presentational components it composes. Neither imports from the other.
3. **services** — `productLookup` is defined as an interface
   (`ProductLookupService.fetchByBarcode`) with one concrete implementation
   (`openFoodFactsLookupService`). `ScanFlow` takes the service as a prop
   (`lookupService = openFoodFactsLookupService`), so tests/future providers (e.g. a
   different food database, or a local cache) can be swapped in without touching UI.
4. **domain** — pure, framework-free functions/types. `ingredients/*` has no
   dependency on React Native or the service layer; it only transforms strings. This
   is why it can exist fully built (with the E-number/percentage parsing logic) while
   still being unused — it's ready for whatever the next phase wires it into.

`components/` sits outside this stack as shared leaf UI (spinner, plain text message)
used by more than one feature.

## Data flow

```
 User points camera
        │
        ▼
 BarcodeCameraView                 (expo-camera onBarcodeScanned, fires once via hasScanned guard)
        │  barcode: string
        ▼
 ScannerScreen.onScanned  ────────▶ ScanFlow.handleScanned(barcode)
                                          │
                                          │ 1. setScreen({ name: 'loading', barcode })
                                          │    → renders <LoadingIndicator />
                                          │
                                          │ 2. await lookupService.fetchByBarcode(barcode)
                                          ▼
                          openFoodFactsLookupService.fetchByBarcode
                                          │
                                          │ GET world.openfoodfacts.org/api/v2/product/{barcode}.json
                                          │   ?fields=product_name,ingredients_text
                                          ▼
                              ┌─────────────────────────────┐
                              │ response.ok === false        │──▶ throws
                              │ data.status !== 1             │──▶ { found: false }
                              │ otherwise                     │──▶ { found: true, productName, ingredientsText }
                              └─────────────────────────────┘
                                          │
                                          │ 3a. success → setScreen({ result })
                                          │ 3b. throw   → setScreen({ result: { error: true } })
                                          ▼
                                   ResultScreen(barcode, result)
                                          │
                     ┌────────────────────┼─────────────────────────┐
                     ▼                    ▼                         ▼
              'error' in result   found === false           found === true
              → InfoMessage        → InfoMessage             → ProductDetails
              (network/HTTP        ("not in OFF DB yet,       (renders productName
               failure)             OCR coming later")         + raw ingredientsText
                                                                as-is, unparsed)
```

Key points:

- **State lives in one place.** `ScanFlow` is the only component with `useState`;
  everything downstream is props-driven, which keeps `ScannerScreen`/`ResultScreen`
  easy to test or swap independently.
- **Three outcomes, not two.** The `ProductLookupResult` type only models
  `found: true | false`; the third case (`{ error: true }`) is layered on by
  `ScanFlow` for transport/HTTP failures, so `ResultScreen`'s props type is
  `ProductLookupResult | { error: true }` rather than baking errors into the service
  contract.
- **`ingredientsText` is shown raw.** `ProductDetails` does not call
  `parseIngredientList` — the Open Food Facts string is displayed verbatim. The
  `domain/ingredients` pipeline (extract → split → normalize → detect E-numbers) and
  the `AdditiveDatabase` lookup interface exist but have no caller yet; that's the
  seam the next phase (ingredient flagging/scoring) plugs into.
- **The scan-once guard** lives in `BarcodeCameraView` (`hasScanned` local state), not
  in `ScanFlow`, so re-mounting `ScannerScreen` (via "Scan again") naturally resets it.
