# Pre-Phase-1 decisions

Resolved via a wayfinder session on 2026-09-20, before Phase 1 (project setup) begins. See [foodsafe-project-brief.md](./foodsafe-project-brief.md) for the full project brief these decisions extend.

## App identity

- **Display name:** MyFood
- **Package ID (Android application ID):** `com.myfood.app`
  - Generic placeholder reverse-domain — not tied to any real domain. Rename before any store submission if a real domain is registered later; the package ID cannot change after publishing without becoming a new app listing.

## Expo SDK / EAS Build

- **Current stable Expo SDK (as of 2026-09-20):** SDK 57. Confirmed via [Expo Camera docs](https://docs.expo.dev/versions/latest/sdk/camera/) page metadata.
- **EAS Build free tier limits** (source: [expo.dev/pricing](https://expo.dev/pricing)):
  - 15 Android + 15 iOS builds per month
  - Low-priority queue (90+ min wait possible at peak times)
  - 45-minute build timeout (vs. 2 hours on paid tiers)
  - 1 concurrent build at a time
  - Medium workers only (large workers need a paid plan)
  - 25 projects total, 1,000 MAU for OTA updates
  - Fits the "near-zero cost" budget constraint for solo Phase 1/2 development; revisit if build volume grows during testing.

## Barcode scanning: Expo Go vs. dev client

- `expo-camera` barcode scanning **works in Expo Go** — it does not by itself require a custom development build. Source: [Expo Camera SDK docs](https://docs.expo.dev/versions/latest/sdk/camera/) (barcode scanning listed as supported on Expo Go).
- Phase 1 still targets a **development build** (per the brief, section 10) because Phase 5's on-device ML Kit OCR will need one — the barcode-only Phase 2 work does not force it, but there's no reason to change the brief's existing plan to build a dev client from the start.
