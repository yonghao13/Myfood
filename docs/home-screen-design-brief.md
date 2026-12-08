# Design Brief — MyFood Home Screen

> Handoff document for a UI/UX designer. Everything here is about the **home screen only** (the new first screen of the app). It describes what the app is, what exists today, what the screen has to do, and the technical constraints the design has to live inside.

---

## 1. The app in one paragraph

**MyFood** is an Android app for supermarket shoppers. You scan a food product's barcode (or photograph its ingredient label), and the app tells you two things: an **overall score from 0–100**, and a list of **flagged ingredients** — each with a severity level and a citation to a public source (IARC, EFSA, and similar). The point of the app is trust: every flag traces back to a real, cited source, and nothing is invented. It works offline for known ingredients, has no user accounts, and stores scan history only on the phone.

Target user: someone standing in a supermarket aisle, holding a product in one hand and a phone in the other, deciding whether to put it in the basket. Speed and one-glance legibility matter more than depth.

## 2. The problem we are solving with this screen

Right now the app **opens directly into a live camera viewfinder**. First launch shows a camera-permission prompt, then a full-screen camera with a thin hint line ("Point your camera at a product barcode") and a small history button.

That is wrong for three reasons:

1. **No orientation.** A first-time user has no idea what the app is, where the scores come from, or why they should trust it. The camera demands an action before explaining anything.
2. **The permission prompt arrives with no context.** We ask for camera access before the user knows what the app does, which is the worst possible moment to ask.
3. **Nothing else is reachable.** Scan history, the label-photo path, and the "information only, not medical advice" disclaimer are all buried behind or inside the scan flow.

We want a **home screen that becomes the app's entry point**, with scanning as a deliberate action the user takes *from* it.

## 3. What the home screen must do

In priority order:

1. **Make "Scan a product" the obvious primary action.** It should be reachable with a thumb, one tap, without reading anything first. A returning user should be able to open the app and scan in under a second.
2. **Say what the app does and why it can be trusted**, briefly, for a first-time user. The trust story is the product's whole reason to exist and is currently invisible.
3. **Offer the secondary paths** — scan history, and photographing an ingredient label directly (for products with no barcode, or barcodes that return no ingredient data).
4. **Carry the required legal/attribution text** without making the screen feel like a terms page: the "For information only. Not medical advice." disclaimer, and Open Food Facts attribution (its data is ODbL-licensed and must be credited wherever used).

## 4. Content inventory

Everything the screen may need to show. Treat this as raw material, not a layout — decide what earns space, what collapses, and what moves to a second level.

**Identity**
- App name: MyFood
- A short line on what it does. Working copy: "Scan a product. See what's in it."

**Primary action**
- Scan a barcode → opens the camera scanner

**Secondary actions**
- Photograph an ingredient label → opens the label camera (OCR path)
- Scan history → list of past scans

**Trust / explanation (first-time users)**
- Flags come from a curated database of additives, each with a cited public source (IARC, EFSA)
- Scoring is deterministic and explainable — the same ingredients always produce the same score
- Works without an account; history stays on the phone and is never uploaded

**Recent activity (returning users)**
- The last few scans: product name, score, score band colour, time since the scan
- Tapping one re-runs the scan for that barcode

**Footer**
- "For information only. Not medical advice."
- "Product data from Open Food Facts"

## 5. States to design

| State | What the user sees / what's missing |
|---|---|
| **First launch** — no scans, camera permission not yet granted | The explanation matters most here. Tapping the primary action leads to the permission request, so this screen is where we earn that permission. Consider whether to explain the camera need *before* the system dialog appears. |
| **Returning, has history** | Recent scans are the most useful content. The explanation block can shrink or disappear. |
| **Returning, history empty or cleared** | Same as first launch minus the permission question. |
| **Camera permission denied** | The primary action can't work. The user needs to understand why and how to fix it (Android settings). Currently this is a plain sentence with a button. |
| **History unreadable** (rare SQLite failure) | Recent scans can't load. Should fail quietly — it must not block scanning. |

## 6. Interaction map

```
HOME
 ├─ Scan a barcode ──────► Barcode camera ──► loading ──► Result
 ├─ Photograph a label ──► Label camera ────► loading ──► Result
 ├─ Scan history ────────► History list ────► (tap entry) ► re-scan ► Result
 └─ Recent scan (tap) ───► re-scan ─────────────────────► Result
```

Every path returns to Home. There is no tab bar, no drawer, and no navigation chrome today — the app swaps full screens. If the design wants persistent navigation, say so explicitly, because it's a structural change.

## 7. Design constraints

**Platform**
- React Native via Expo, Android only for v1 (iOS is a later project — don't design anything Android can't do)
- Portrait orientation only
- **Light mode only** (`userInterfaceStyle: "light"`). No dark variant needed yet, but don't design something that would be impossible to darken later.
- Phone screens, not tablets. Assume a range from small (~360dp wide) to large.
- One-handed use in a noisy, bright, distracting environment. Primary action within thumb reach.

**Existing visual tokens** — these are already used by the score dial, flag cards, and history rows. Reuse them so the home screen doesn't drift from the rest of the app. If you want to change them, that's fine, but it's a system-wide change and should be called out.

| Token | Value | Use |
|---|---|---|
| text | `#1a1a1a` | Primary text |
| textMuted | `#666` | Secondary text |
| textFaint | `#999` | Footnotes, unverified state |
| surface | `#fff` | Background |
| surfaceMuted | `#f4f4f5` | Cards, subtle fills |
| border | `#e4e4e7` | Dividers, card edges |
| link | `#1565c0` | Links |
| band: Good | `#2e7d32` | Score 80–100 |
| band: Caution | `#f9a825` | Score 50–79 |
| band: Avoid | `#c62828` | Score 0–49 |

Android adaptive icon background is `#E6F4FE` (pale blue), if a brand colour is needed as a starting point.

**Accessibility**
- Score must never be communicated by colour alone — the band label ("Good" / "Caution" / "Avoid") always accompanies it.
- Must remain usable at large system font sizes.
- Tap targets no smaller than 48dp.

**Tone**
- Factual and calm, never alarmist. The app says "IARC Group 2B — possibly carcinogenic to humans", never "this causes cancer". Home-screen copy should match that restraint: no scare framing, no marketing hype, no health claims.

## 8. Out of scope

Don't design these — they either exist already or are explicitly not in v1:

- The result screen, score dial, and flag cards (already built)
- The history list screen itself (already built — only its entry point and the "recent scans" preview on Home are in scope)
- Onboarding carousels, sign-up, or login (no accounts in v1)
- Settings, profile, allergy preferences, product comparison, nutrition scoring
- Multiple languages (English only in v1)
- Dark mode

## 9. Deliverables we'd like

1. A layout for the home screen covering the states in section 5 — at minimum **first launch (empty)** and **returning user with recent scans**.
2. A clear visual hierarchy decision: how much space the explanation gets versus the primary action versus recent scans, and how that shifts between the two states.
3. Component-level specs — spacing, type sizes and weights, corner radii, and which of the existing tokens each element uses. The codebase is built from small composed components, so call out reusable pieces (card, list row, primary button, section header) rather than a single monolithic screen.
4. A recommendation on **when and how to ask for camera permission** — before the primary action, or after tapping it.
5. Any token additions you need (a brand/accent colour, an elevation scale) listed explicitly so they can be added to the shared theme.

## 10. Open questions for the designer

- Should the app keep swapping full screens, or is this the moment to introduce a bottom tab bar (Home / History)?
- Should "photograph a label" sit on Home as a co-equal action, or stay a fallback offered only after a barcode scan turns up no ingredients?
- How prominent should the trust story be for a returning user — a permanent element, a collapsible one, or gone entirely after the first few sessions?
