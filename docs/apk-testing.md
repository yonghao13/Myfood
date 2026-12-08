# Sharing a test APK (Phase 8)

APK only, per the brief (section 14). No Play Store setup until the distribution channel is decided (brief section 12).

## Why the `preview` profile needs environment variables

A development build loads its JavaScript from the Metro server on your machine, so it picks up `.env` at runtime. A `preview` build does not: the JS bundle is built on EAS servers, and `.env` is gitignored, so `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` would be `undefined` in the APK. The app would install and scan, but every product would come back with no flagged ingredients (no additive database) and the AI fallback would fail silently.

Both values are already public by design — anything prefixed `EXPO_PUBLIC_` is embedded in the client bundle, and the Supabase anon key is protected by RLS, not by secrecy. They still shouldn't be committed to git, so they live as EAS environment variables instead.

Set them once per environment:

```sh
eas env:set --name EXPO_PUBLIC_SUPABASE_URL --value "https://<your-ref>.supabase.co" --environment preview --visibility plaintext
eas env:set --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<your-anon-key>" --environment preview --visibility sensitive
eas env:list --environment preview   # confirm both are there before building
```

`eas.json`'s `preview` profile declares `"environment": "preview"`, so those variables are injected at build time, and `"android": { "buildType": "apk" }` makes the APK output explicit rather than relying on `distribution: internal`'s default.

## Building and sharing

```sh
eas build --platform android --profile preview
```

EAS prints a download page URL when the build finishes. Send testers that link, or the `.apk` file directly.

## What to tell testers

1. Opening the link on an Android phone downloads an APK. Android will warn about installing from an unknown source — they must allow it for their browser/file manager. That warning is expected for any app not distributed through the Play Store.
2. There are no automatic updates. Each new build is a new link to install over the old one.
3. The app asks for camera permission on first scan. Nothing is uploaded: scan history stays on the phone.
4. Scores come from a small, still-growing additive list. A product with no flags may simply contain nothing the database knows yet.

## What to ask testers to report

- Barcodes that scan but return "not in the Open Food Facts database yet".
- Ingredient labels where the photo/OCR path reads the wrong text or produces an obviously wrong score (the known gap — see v2 roadmap item 4).
- Any flagged ingredient whose source link doesn't back up what the app says. This one matters most: it's a trust bug, not a UI bug.
- Products that feel mis-scored, with a photo of the label.

## Before the build

- Run `supabase/seed-phase8.sql`, then verify entries and set `review_status = 'verified'` on the ones you've checked. Unverified rows are invisible to the app, so an unverified database means an APK that flags nothing.
- Supabase free projects pause after inactivity (brief section 11). Check the project is awake before handing out the link.
