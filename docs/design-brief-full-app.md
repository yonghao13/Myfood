# MyFood — Full Design Brief & System Behaviour

> Handoff document for a UI/UX designer redesigning the whole app. It describes what the app is, every screen that exists today, every state each screen can be in, the exact copy currently shown, what data is and isn't available at each moment, and the constraints a design has to live inside.
>
> Everything in sections 3–13 is **current, verified behaviour read from the code** — not aspiration. Sections 14–18 are the design ask.

---

## 1. The product

**MyFood** is an Android app for supermarket shoppers. The user scans a food product's barcode, or photographs its ingredient label. The app returns:

1. An **overall score, 0–100**, in one of three bands (Good / Caution / Avoid)
2. A list of **flagged ingredients**, each with a severity level and a **link to a cited public source** (IARC, EFSA, and similar)

**The user.** Someone standing in a supermarket aisle, product in one hand, phone in the other, deciding whether to put it in the basket. One-handed. Possibly in a hurry. Bright, noisy, distracting environment.

**Why the app exists.** A general AI chatbot can already read a photo of a label. MyFood only justifies existing because of these four things, in this priority order:

1. **Trust in sources** — every flag comes from a curated database with a citation. The app never invents a health claim.
2. **Near-zero running cost** — the database answers almost every scan; AI is a capped last resort.
3. **Fast** — a result in a few seconds.
4. **Clean, friendly UI** — the score readable at a glance.

When two of these conflict, the higher one wins. That ordering should shape the design: **a design that looks better but obscures where a flag came from is the wrong design.**

**Current status.** v1 is functionally complete and built as an APK for testers. No user accounts, no cloud sync, English only, Android only, light mode only. The additive database holds **31 human-verified additives** (10 high severity, 12 moderate, 9 low) and is intended to grow to ~200.

## 2. Non-negotiables

These are legal, store-policy, and licence requirements. A design can move them, restyle them, or change their prominence, but **cannot remove them**.

| Requirement | Where it applies |
|---|---|
| "For information only. Not medical advice." | Any screen showing a score or a health flag |
| "The score reflects listed ingredients only. It does not know amounts and does not cover nutrition (sugar, salt, fat)." | Alongside the disclaimer |
| A **source name and a working link** for every flagged ingredient | Every flag card. A flag with no source must say so out loud, not render silently. |
| Open Food Facts attribution + ODbL licence mention | Any screen showing data derived from an Open Food Facts lookup |
| AI-derived flags labelled **"unverified"** and stated not to affect the score | Any AI-suggested flag |
| Sourced language only — "IARC Group 2B — possibly carcinogenic to humans", never "this causes cancer" | All copy, everywhere |

Tone follows from that last one: **factual and calm, never alarmist.** No scare framing, no marketing hype, no health claims in headline copy.

## 3. Screen map as built today

The app has **no navigation chrome at all** — no tab bar, no drawer, no header, no back gesture handling. A single state machine swaps full screens. There is no transition animation.

```
                    ┌──────────────────────────────────────┐
                    │  App launch → ScannerScreen (camera) │  ← the app's current entry point
                    └──────────────────────────────────────┘
                         │                        │
              barcode detected            "History" button
                         ▼                        ▼
                  LoadingIndicator         HistoryScreen
                  (full-screen spinner)     │        │
                         ▼             tap row    "Back to scanner"
                   ResultScreen ◄──────────┘        │
                    │        │                      ▼
        "Scan again"│        │"Take a photo of   ScannerScreen
                    │        │ the ingredient label"
                    ▼        ▼
             ScannerScreen  LabelPhotoScreen
                                │        │
                          "Take photo"  "Cancel"
                                ▼          ▼
                        LoadingIndicator  ScannerScreen
                                ▼
                          ResultScreen
```

Every path eventually returns to the scanner. There is currently **no home screen, no settings, and no way to see how the score works.**

## 4. ScannerScreen — barcode capture

**Purpose.** Detect a barcode and hand it to the lookup flow.

**Behaviour**
- Opens a full-bleed live camera preview.
- Accepts four barcode formats: EAN-13, EAN-8, UPC-A, UPC-E.
- Detection is **fire-once** — after the first barcode is read, the scanner stops listening. There's no way to re-arm without leaving and returning to the screen.
- Detection is automatic; there is no shutter button and no manual confirm.
- No visual feedback on detection: no frame, no flash, no haptic, no sound. The screen simply swaps to a spinner.
- No torch/flash control, no zoom, no manual barcode entry.

**Current elements**
- Live camera preview, edge to edge
- A pill of white text on 60%-black, bottom centre, 48dp from the bottom: *"Point your camera at a product barcode"*
- A floating pill button, top right, 48dp down / 20dp in, 55%-black with white 13px semibold text: *"History"*

**States**
| State | What happens today |
|---|---|
| Permission not yet determined | A blank white screen (no spinner, no text) for as long as the check takes |
| Permission not granted | Centred text *"MyFood needs camera access to scan barcodes."* above a default-styled button *"Grant camera permission"* |
| Permission permanently denied | Identical to the above — the button silently does nothing, because Android won't re-prompt. **Dead end with no explanation.** |
| Scanning | Camera + hint + history button |
| Barcode detected | Immediately replaced by a full-screen spinner |

**Known problems**
- Opening straight into a camera gives a first-time user no idea what the app is or why its verdicts can be trusted, and asks for camera permission before earning it.
- There's no aiming target, so users don't know where to put the barcode.
- No feedback on a successful read.
- The permanently-denied state is unrecoverable from inside the app.

## 5. LoadingIndicator — the wait

**Purpose.** Covers two separate waits.

**Behaviour.** A large centred platform spinner on white. No text, no progress, no context, no cancel. The same screen is used for both:
- **Barcode wait** — Open Food Facts network lookup → parse → match every ingredient against the additive database → (possibly) one AI fallback call **per unmatched ingredient**, all in parallel → save to history.
- **OCR wait** — on-device ML Kit text recognition → parse → match → AI fallback → save.

**Timing reality.** The barcode path is usually a second or two, but the AI fallback fires one network round trip for **each** unmatched ingredient. A label full of unknown ingredients can therefore make this wait noticeably long, with nothing on screen explaining why. There is no timeout and no way out but to kill the app.

**Known problems**
- No distinction between the two waits, so the user can't tell what's happening.
- No staged feedback ("Looking up product…" → "Checking ingredients…"), even though the stages are known.
- No cancel. No timeout.

## 6. ResultScreen — the payload

**Purpose.** The screen the whole app exists to show. A scrolling page, 24dp padding, 16dp gaps.

**Data available**
- The scanned `barcode` (always)
- `productName` — **can be null** even on a successful lookup
- `ingredientsText` — the raw ingredient string, **can be null**; English preferred, otherwise whatever language Open Food Facts holds
- `score` (0–100) and `band` (good / caution / avoid)
- `flagged[]` — matched additives, each with canonical name, optional E-number, severity, a one-sentence summary, and zero or more sources (source name, classification text, URL)
- `aiSuggestions[]` — AI-derived possible concerns, always severity "unverified"
- `unmatched.length` — how many parsed ingredients the database didn't recognise

**Elements top to bottom, as built**
1. *"Barcode: 5000112637922"* — 14px muted. Raw, unformatted, always shown, currently the first thing on the page.
2. **Score summary** (only when a score exists) — centred. A 160dp circular dial, 12dp stroke, grey track, coloured arc starting at 12 o'clock, the number in 44px bold band colour at the centre with *"out of 100"* in 12px faint beneath. Under the dial: a solid band-coloured pill with white 13px bold uppercase letter-spaced text — GOOD / CAUTION / AVOID. Under that: *"Based on listed ingredients only"* in 12px faint.
3. **Product details** — product name in 22px semibold, or *"Unnamed product"* if null. Then a 14px semibold label *"Ingredients"* and the full ingredient text, re-flowed one ingredient per line at 15px / 21px line height. Labelled sections ("Contains:", "May contain:") stay as paragraphs. **This is untruncated and can be very long** — a busy label pushes everything below it far off screen.
4. **Section heading** *"FLAGGED INGREDIENTS"* — 14px bold, uppercase, muted, 0.5 letter-spacing.
5. **Flag cards** — see section 7.
6. **Disclaimer block** — muted grey fill, 8dp radius, 12dp padding, holding the two required sentences at 13px semibold and 12px faint.
7. **Review note** (whenever a score exists) — 12px faint italic: *"Flagged ingredients are still pending human review — see the developer's issue tracker for verification status."* This is developer-facing text currently shipping to users.
8. **Actions** — default platform buttons, stacked, at the bottom of the scroll: *"Take a photo of the ingredient label"* (only when ingredient text is missing) and *"Scan again"* (always).
9. **Attribution** — 11px faint, 24dp above: *"Product data from Open Food Facts, available under the Open Database License (ODbL)."*

**States**
| State | What's shown |
|---|---|
| **Scored, flags found** | Everything above. The common good case. |
| **Scored, no flags** | Dial reads 100 / GOOD, and in place of cards: *"No flagged ingredients found against our current test additive list."* Note the honesty — a 100 means "nothing we know about", not "safe". The design must not let a green 100 imply a clean bill of health. |
| **Product found, no ingredient text** | No dial at all. Product name, *"No ingredient text available for this product."*, then *"No ingredient text to score for this product yet."*, and the photo-the-label button appears. |
| **Product not in database** | Only *"This product isn't in the Open Food Facts database yet."* plus the disclaimer, the photo button, and "Scan again". No product name, no score. |
| **Lookup failed** (network/API error) | Only *"Something went wrong looking up this product. Check your connection and try again."* — with **no retry button**; the user has to scan the product again from scratch. |
| **Result from an OCR photo** | Same layout, but the product name may be null and the "ingredient text" is raw OCR output — which can include nutrition tables and marketing copy (see section 10). |

**Known problems**
- Hierarchy is inverted: a raw barcode number leads, and the score — the reason the user is here — sits below it.
- The full ingredient text sits *between* the score and the flags, so on a long label the flags are effectively hidden.
- Actions are at the bottom of an arbitrarily long scroll. There's no persistent way to scan the next product, which is the single most likely next action in a supermarket.
- Nothing explains how the score was derived. There's no "how is this calculated?" affordance anywhere in the app.
- Developer-facing copy (the review note, "our current test additive list") is visible to users.
- The error state has no retry.

## 7. Flag cards and the severity model

Each flagged ingredient renders as a card: white fill, 1dp border, 10dp radius, with a **5dp full-height severity stripe** down the left edge. Inside, 12dp padding: the title in 15px bold (canonical name plus E-number in brackets when known, e.g. *"Aspartame (E951)"*), a severity **pill** on the same row (1dp border in the severity colour, 999dp radius, 11px semibold text in the same colour), a 13px muted one-sentence summary below, then the citation row.

**Citation row.** One line per source, 12px muted: the source name in semibold, then an em-dash, the classification text, then an underlined blue *"View source"* that opens the URL in the system browser. If an entry has no sources: *"No source recorded yet for this entry."*

**Severity model** — four levels, and note that **moderate and low currently share the same colour**, so the pill label is the only thing distinguishing them.

| Severity | Label shown | Colour | Score effect | Typical basis |
|---|---|---|---|---|
| high | "High concern" | `#c62828` red | −30 | IARC Group 1 / 2A, or banned or restricted in a major jurisdiction |
| moderate | "Moderate concern" | `#f9a825` amber | −15 | IARC Group 2B, or a regulator has flagged concerns |
| low | "Low concern" | `#f9a825` amber | −5 | Limited or contested evidence |
| unverified | "Unverified" | `#999` grey | 0 | AI-derived, not in the curated database |

**AI-suggested cards** use the same card with severity "unverified" and, in place of citations, 11px faint italic: *"Unverified — AI suggestion, pending human review. Does not affect the score."*

**Below the cards**, when anything went unmatched: *"7 other ingredients not yet in our database."* in 12px faint. This is important and currently very quiet — it's the honest admission that the app didn't recognise most of what it read.

## 8. Scoring model the design has to represent

The score is deterministic, versioned, and explainable. Same ingredients always produce the same number.

- Start at **100**. Subtract the deduction for each **unique** flagged additive. Floor at 0. The same additive appearing twice on a label counts once.
- Bands: **80–100 Good** (`#2e7d32` green) · **50–79 Caution** (`#f9a825` amber) · **0–49 Avoid** (`#c62828` red)
- Unverified/AI flags deduct **nothing**.
- The score knows nothing about **amounts**, and nothing about **nutrition** — no sugar, salt, or fat.

Practical consequence for the design: **the score is only as good as the database's coverage.** With 31 additives, most real products score 100. A design that presents a green 100 as a confident verdict will mislead users; the unmatched count and the "listed ingredients only" caveat are what keep it honest, and they need enough visual weight to do that job.

## 9. AI fallback behaviour

When the curated database doesn't recognise an ingredient, the app asks a server-side function (Groq `llama-3.1-8b-instant`, called from a Supabase Edge Function so no key ships in the app). Cost controls: every result is cached server-side so the same ingredient is never paid for twice; **100 calls/day globally**, **20/day per device**; plus a kill switch.

The function can return any of six outcomes, and **the UI currently only has a visual treatment for one of them**:

| Outcome | Meaning | Shown today |
|---|---|---|
| flagged | Possible concern | An "Unverified" flag card |
| not flagged | Ordinary food | Nothing |
| disabled | Kill switch on | **Nothing** |
| rate limited | Daily cap hit | **Nothing** |
| error | Network or model failure | **Nothing** |
| (cached) | Served from cache, no cost | Same as flagged / not flagged |

So when the cap is hit or the service is down, the user sees a result that silently looks identical to "nothing of concern here". **This is a trust problem and worth designing for** — the user should be able to tell the difference between "we checked and found nothing" and "we couldn't check".

The AI never sets severity. Its own guess is stored server-side for human review and is forced to "unverified" before it reaches the app.

## 10. LabelPhotoScreen — the OCR path

**Purpose.** Fallback when a barcode returns no ingredient text, or the product isn't in Open Food Facts.

**How it's reached.** Only from ResultScreen, via *"Take a photo of the ingredient label"*. It is not reachable from the scanner or anywhere else.

**Behaviour.** Full-bleed camera preview with two default-styled buttons floating 32dp from the bottom, side by side: *"Cancel"* and *"Take photo"* (which becomes *"Capturing…"* and disables both while working). Then on-device ML Kit reads the text and the flow continues into scoring.

**States:** permission undetermined (blank screen), permission not granted (*"MyFood needs camera access to photograph the ingredient label."*), ready, capturing.

**Known problems**
- No framing guide, no instruction, no example of what a good shot looks like. A photo too far away, blurred, or cropped mid-list fails silently.
- No review of the captured photo and **no review of the recognised text**. Whatever ML Kit reads goes straight into scoring — including nutrition tables, allergen warnings, and marketing copy. A bad photo can silently produce a confident wrong score with nothing on screen indicating anything went wrong. This is a known, deliberately deferred gap (see section 17) and it cuts directly against the app's first priority.
- No retake. No flash or focus control.

## 11. HistoryScreen — saved scans

**Purpose.** The one extra feature in v1. Scans are saved on the phone only, never uploaded.

**Storage rules** — these shape what the design can show:
- **One row per barcode.** Re-scanning a product replaces its old entry and moves it to the top rather than adding a duplicate.
- Each row stores only **barcode, product name, score, band, flagged count, timestamp** — *not* the ingredients, not the flags. So a history row can never expand into a full result; opening one re-runs the whole scan (and refreshes the stored entry).
- Most recent first, capped at 50.
- Saving is best-effort: if it fails, the failure is swallowed so it can't break a result.

**Elements.** A 22px bold heading *"Scan history"*, 24dp padding. Rows are 44dp band-coloured circles with the score in white 16px bold, then the product name in 15px semibold (single line, truncated; *"Unnamed product"* if null), then a 12px faint meta line: *"Today 14:32 · 3 flagged ingredients"* / *"Yesterday 09:05 · no flags"* / *"3 Sep 2026 · 1 flagged ingredient"*. 1dp divider between rows. Below the list, 12px faint: *"History is stored only on this phone. Nothing is uploaded."* Then default buttons: *"Clear history"* (grey, only when the list isn't empty) and *"Back to scanner"*.

**States**
| State | What's shown |
|---|---|
| Loading | Full-screen spinner *replacing* the list, heading still visible |
| Has entries | The list |
| Empty | *"No scans yet. Scanned products are saved here on your phone."* |
| Read failed | *"Couldn't read your scan history from this device."* — no retry |

**Known problems**
- Tapping a row silently re-runs a network scan; the user gets a spinner with no indication that's what's happening, and it fails entirely when offline even though the score is stored locally.
- "Clear history" wipes everything with **no confirmation step**.
- No search, no filter, no per-row delete, no sort by score.
- The header has no back affordance — returning depends on a button at the bottom of the screen.

## 12. Error and edge-case catalogue

Everything that can go wrong, and what the user gets today. Any of these could use design attention.

| Situation | Today | Gap |
|---|---|---|
| Camera permission denied once | Prompt + button | Doesn't explain why the app needs it |
| Camera permission denied permanently | Same prompt, button does nothing | Unrecoverable; needs a route to Android settings |
| Permission state still loading | Blank white screen | No feedback |
| Offline, barcode scan | Generic error message | No offline detection, no retry |
| Product not in Open Food Facts | One sentence + photo button | The photo path is the real answer here and is underplayed |
| Product found, no ingredients | Message + photo button | Same |
| Ingredient text in another language | Shown and scored as-is | v1 is English-only; the user isn't told |
| OCR reads the wrong region of the label | Scored silently | No review step (section 17) |
| OCR reads nothing / photo unusable | Generic lookup error | Misleading — it wasn't a lookup problem |
| AI cap hit or service down | Looks identical to "nothing found" | Needs a visible distinction |
| Many unmatched ingredients | 12px faint one-liner | Too quiet for how much it changes the meaning of the score |
| Additive entry with no source | *"No source recorded yet for this entry."* | Honest, but unstyled |
| History write fails | Silent | Acceptable |
| History read fails | One sentence, no retry | — |
| Very long ingredient text | Renders in full, unbounded | Buries the flags and the actions |
| Large system font sizes | Untested | Pills, dial centre, and single-line names are the likely breakages |

## 13. Design tokens in use today

The full current palette. Everything in the app draws from this; there is no spacing scale, no type scale, no elevation system, and no dark variant.

| Token | Value | Use |
|---|---|---|
| text | `#1a1a1a` | Primary text |
| textMuted | `#666` | Secondary text, section headings |
| textFaint | `#999` | Footnotes, captions, unverified |
| surface | `#fff` | Backgrounds, text on colour |
| surfaceMuted | `#f4f4f5` | The disclaimer block |
| border | `#e4e4e7` | Card borders, dividers, dial track |
| link | `#1565c0` | "View source" links |
| band good | `#2e7d32` | Score 80–100 |
| band caution | `#f9a825` | Score 50–79 |
| band avoid | `#c62828` | Score 0–49 |
| severity high | `#c62828` | — |
| severity moderate | `#f9a825` | — |
| severity low | `#f9a825` | Same as moderate |
| severity unverified | `#999` | — |

Android adaptive icon background is `#E6F4FE` (pale blue) — the only brand-ish colour that exists. There is no brand identity, no logo treatment beyond the icon, and no custom font: everything is the platform default (Roboto), weights 400/600/700, sizes 11–44px.

Type sizes currently in use: 11, 12, 13, 14, 15, 16, 22, 44. Radii: 8, 10, 999. Padding: 12 inside cards, 24 on screens. Gaps: 2, 4, 8, 10, 12, 16.

**A proper token system — type scale, spacing scale, a brand/accent colour, and a distinct colour for "low" severity — is very welcome.** Name additions explicitly so they can be added to the shared theme.

## 14. Technical constraints

- **Expo / React Native**, TypeScript. Android only for v1 (iOS is a later project — don't design anything Android can't do).
- **Portrait only.** Phones, not tablets. ~360dp to ~430dp wide.
- **Light mode only** today. No dark variant needed yet, but don't design something that couldn't be darkened later.
- Custom drawing is possible (the score dial is SVG), so charts, arcs, and custom shapes are fine.
- Animation is possible but currently **entirely absent** — no screen transitions, no dial animation, no press states beyond opacity.
- Icons: none are in the app today. Adding an icon set is fine, but say which one.
- Images: there are no product images (Open Food Facts has them, but the app doesn't request them). Ingredient/additive illustrations don't exist and would need sourcing.
- **Codebase is built from small composed components.** Specs should be component-level — a card, a list row, a primary button, a section header — not one monolithic screen. Reusable pieces that work across screens are more valuable than bespoke per-screen layouts.
- Accessibility: the score must **never** be communicated by colour alone (the band label always accompanies it); tap targets ≥48dp; must survive large system font sizes.

## 15. What we'd like designed

The whole app, in this priority order.

1. **A home screen that becomes the app's entry point.** It doesn't exist yet — the app opens straight into a camera. It needs to make "scan a product" the obvious one-tap primary action, say briefly what the app does and why it can be trusted, expose history and the photo-a-label path, carry the disclaimer and attribution, and be the place where camera permission is earned rather than demanded. Design at least the **first-launch/empty** and **returning-user-with-recent-scans** variants.
2. **ResultScreen, rebuilt around its hierarchy.** Score first. Flags second. Ingredient text available but not in the way. A persistent "scan next" action. An honest treatment of low database coverage and of unmatched ingredients. Cover all six states in section 6.
3. **The scan and capture experiences.** An aiming target for the barcode, feedback on a successful read, framing guidance for the label photo, and a re-armable scanner.
4. **The wait.** Staged, contextual feedback for the two different loading paths.
5. **Permission and error states** as first-class screens, including the permanently-denied dead end.
6. **History**, including a route back that isn't at the bottom of the screen, and confirmation before clearing.
7. **A "how is this score calculated?" view** — doesn't exist, and is the most direct way to deliver on the app's stated first priority. The content is section 8.
8. **A token system** — type scale, spacing scale, radii, an accent colour, and a distinct "low severity" colour.

**Also worth your recommendation:** whether the app should keep swapping full screens or adopt a bottom tab bar (Home / History), and whether "photograph a label" belongs on the home screen as a co-equal action or stays a fallback offered only after a barcode scan comes up empty.

## 16. Out of scope

Not in v1, so please don't design them: user accounts, login, or sign-up · cloud sync · personal allergy profiles · product comparison or "healthiest X" search · nutrition scoring · multiple languages · dark mode · iOS-specific patterns · settings or profile screens · onboarding carousels (a single well-designed home screen should do this job) · monetisation or paywalls.

## 17. Known gaps already logged

Context so you don't design around a problem we already know about:

- **No OCR text review step.** Deferred to v2 by the developer. Whatever ML Kit reads goes straight into scoring. Already flagged as the highest-priority v2 item because it can silently produce a wrong score.
- **No score explanation view.** Also v2. Section 15 item 7.
- **Flag cards are text-only.** v2 wants an icon or illustration per additive or severity tier, and a short *sourced* example of the concern associated with each additive — but any health-effect copy needs a citation before it can ship, so that content doesn't exist yet. Design the container; assume the copy is one cautious sourced sentence.
- **AI suggestion cards may not currently render**, due to a mismatch between the status value the server returns and the one the app checks for. A code fix, not a design problem — but it means the "unverified" card treatment is effectively unexercised in the build you may be given.
- **Database coverage is 31 of a target ~200 additives.** Most real products will score 100 today. Design for that reality, not for the mature database.

## 18. Deliverables

1. Screens and states per section 15, at minimum for the home screen and the result screen.
2. A clear hierarchy rationale for the result screen — what leads, what's demoted, what collapses, and how the low-coverage caveat stays honest without dominating.
3. Component-level specs: spacing, type sizes and weights, radii, colours by token name, and press/disabled states.
4. A recommendation on when and how to request camera permission.
5. Any token additions listed explicitly, with values.
6. A recommendation on navigation structure (full-screen swapping vs. tabs).
