# Phase 8: additive list expansion + test APK

Phase 8 has no app code in it. It's the brief's section 10 item 8 — "expand DB to the full starter list (human-verified), then share an APK with a few testers" — so the work is data and release configuration.

## What's new

```
supabase/
├── seed-phase8.sql        23 new additives (8 → 31), all pending_review, all cited
└── verify-additives.sql   Review queries: what's unreviewed, what has no source, how to promote

docs/
└── apk-testing.md         Building the preview APK, what to tell testers, what to ask back

eas.json                   CHANGED: preview profile gets environment + explicit APK buildType
```

## The additive list: 8 → 31

Phase 4 seeded 8 additives. `seed-phase8.sql` adds 23 more, grouped by why they're flagged rather than by what they do:

| Group | Entries | Severity basis |
|---|---|---|
| "Southampton colours" | E102, E104, E110, E122, E124, E129 | EU Regulation 1333/2008 Article 24 requires the "may have an adverse effect on activity and attention in children" label → regulator-flagged → **moderate** |
| Nitrites/nitrates | E249, E251, E252 (E250 was already in) | IARC Group 2A for ingested nitrate/nitrite under nitrosating conditions → **high** |
| Withdrawn/prohibited | Cyclamate (E952), brominated vegetable oil, partially hydrogenated oil | Prohibited or de-authorised in the US → **high** |
| Regulator-flagged | Sulphur dioxide (E220), sodium metabisulphite (E223), sodium aluminium silicate (E554) | EU allergen declaration rules; EFSA aluminium TWI exceedance → **moderate** |
| Limited/contested | BHT (E321), saccharin (E954), acesulfame K (E950), sucralose (E955), carrageenan (E407), phosphoric acid (E338), azodicarbonamide (E927a), carmine (E120) | IARC Group 3, temporary ADIs, WHO non-sugar-sweetener guidance, labelling-only requirements → **low** |

Severity was assigned by the brief's section 6 rule, not by judgement calls — high means IARC 1/2A or banned in a major jurisdiction, moderate means IARC 2B or a regulator has flagged a concern, low means limited or contested evidence.

### Every URL in the file was fetched before it was written down

Each `classification_text` repeats only what its `source_url` actually says. Two consequences worth recording:

- **Sodium aluminium phosphate (E541) was dropped**, despite being an obvious "aluminium additive" candidate. EFSA's 2018 re-evaluation concludes it is "of no safety concern in the current authorised uses and use levels." Flagging it would have been an invented health claim. Sodium aluminium **silicate** (E554) is in instead, because EFSA's 2020 opinion does find exposure exceeding the aluminium TWI for children.
- **Carmine's summary claims only what the FDA guidance states** — that it must be declared by name on labels since the 2009 final rule. The allergy rationale that's widely repeated online isn't in that document, so it isn't in the entry.

This does not make the entries verified. Everything inserts as `pending_review`, invisible to the app under the Phase 4 RLS policy, until the developer opens each link personally. `verify-additives.sql` exists to make that pass mechanical: query 1 lists what's unreviewed with its links, query 2 catches any entry with no source at all, query 3 promotes one additive at a time (deliberately not in bulk).

### Aliases are constrained by how matching works

`supabaseAdditiveDatabase.findByName` matches when the parsed ingredient **contains** an alias, so a short alias is a false-positive generator. `ADA` (azodicarbonamide) and `BVO` (brominated vegetable oil) were left out for that reason; `BHT` was kept because three letters in that order rarely occur inside another ingredient word. US label names are included where they differ (`red 40` for E129, `yellow 5` for E102), since the brief scopes v1 to English labels but not to EU ones.

## The APK: the environment variable trap

`eas.json`'s `preview` profile would have built an APK that installs, scans, and silently flags nothing.

Development builds load JS from the Metro server on the developer's machine, which reads `.env`. A `preview` build bundles JS on EAS servers, where `.env` doesn't exist — it's gitignored (and correctly so, per the Phase 4 issue log entry). `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` would both be `undefined`, so `supabaseAdditiveDatabase` would fail its fetch and every product would score 100 with no flags. That's the worst possible failure mode for this app: not an error, just quiet wrongness.

Fix is configuration plus a documented setup step:

```json
"preview": {
  "distribution": "internal",
  "environment": "preview",
  "android": { "buildType": "apk" }
}
```

with the values stored as EAS environment variables (`eas env:set ... --environment preview`) rather than committed. `buildType: "apk"` is explicit even though `distribution: "internal"` already implies it — the APK-only rule is a brief requirement (section 14), so it shouldn't depend on a default.

## Still the developer's call

- **Running the seed and the review pass.** Both files follow the existing convention of being run by hand in the Supabase SQL editor; nothing in this phase writes to the live database automatically.
- **Whether 31 is "the full starter list."** The brief's section 8 sets ~30 verified additives as the milestone to prove the flow and ~200 as the eventual target. 31 hits the first. Getting to 200 is the same loop — find an authoritative source, read it, write the entry, verify it — at roughly 8x the volume, and is worth doing in batches rather than one sitting.
- **Distribution channel** (brief section 12) stays open. Nothing here sets up Play Store publishing.
