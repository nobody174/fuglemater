# Changelog

## Christmas card — 2026-12-14
- Small card (95 x 135 mm) with the QR code in `docs/julekort/`: PNG and a PDF with four per A4 sheet. Made by `tools/card.py`.

## Checked sum — 2026-12-14
- The basket bar shows "Krysset av: X kr" for ticked items, with "av totalt Y kr" below. The "Sum med presenninger" lines also show the ticked sum. Cache v=30.

## Documentation — 2026-12-12
- Added `README.md`; documentation brought up to date with the code.

## QR code and gift testing — 2026-12-05
- QR code for the page in `docs/qr/` (PNG with label, and SVG).
- `?gave` in the URL always shows the Christmas gift.
- Basket sum for Ferdig no longer says "+ brett": both Fyndiq prices are known.

## Shopping rows and copy — 2026-12-05
- Product name is now the shop link (underlined, ↗); the separate link button on the right is gone.
- Only the checkbox ticks a row (44 px tap area around the box); tapping the name opens the shop.
- Removed the two "ikke testet" notes (Bygg and Kveld).
- Gift now shows on every new visit (new tab/session, e.g. each QR scan), not once per day; reload in the same tab skips it.

## Intro — 2026-12-05
- New "Hva er dette?" box at the top (problem, solution, veranda picture, how to use the page), so first-time visitors understand it. Replaces the collapsed "Hvorfor" box. Header subtitle rewritten. Hidden in print to keep 4 pages.

## Housekeeping — 2026-12-05
- The root `index.html` (+ css, js, fonts, img, audio) is now the only copy. `/redesign/` is a redirect to the main page so old links still work.
- Tools point at the root: `check.py` (page, weight = page + css/js/fonts/img, HTML check on the live page only), `diagrams.py`, `birds.py`.
- Fyndiq 12,5" tray price: 384 kr (counts in the basket).
- Christmas gift and music stay; they switch off by themselves after 6 January.

## Real recording — 2026-12-05
- Music now plays a real choir recording: "Silent Night" by the United States Army Chorus (public domain, US government work), `audio/glade-jul.m4a` (1.2 MB, 2:30, loops). Credits in `audio/CREDITS.md`.
- The synthesized music box stays as fallback if the file cannot play.
- Fix: opening the gift always starts the music, even if it was switched off earlier with ♪ (owner found it did not start on iPhone).

## Music fix and new arrangement — 2026-12-05
- Fix: music did not start from the gift on iPhone (it listened to `pointerdown`, which iOS does not accept for audio). Now the gift's `click` starts it directly; fallback is the first click anywhere.
- New arrangement: FM bell melody, sine bass on beats 1 and 4, chord plucks, sleigh bells on every eighth, faster tempo (0.2 s per eighth), compressor on the output.

## Welcome gift — 2026-12-05
- Christmas welcome screen: a wrapped present ("God jul! Trykk på gaven"). Tap: the lid flies off, confetti bursts, the page fades in, and the music starts on the same tap.
- Once per day (`fm-gift`), Dec 1 – Jan 6. Reduced motion: just fades. Not shown in print or to the check tool.
- To remove: delete the marked HTML block in `index.html`, the "Welcome gift" CSS block and the "Welcome gift" JS block.

## Christmas music — 2026-12-05
- "Glade jul" (Stille Nacht, Gruber 1818, public domain) played as a synthesized music box (Web Audio, no file, no external host). Active Dec 1 – Jan 6 only.
- Starts on the first tap anywhere (browsers block sound before a tap). Round ♪ button top right stops and starts it; "off" is remembered.
- check.py now guards the archived old page at `/v1/` (base 5c4bc1a) instead of the root.

## Phase 10 — 2026-12-05
- Swap: the redesign is now `index.html` at the main URL (same address, QR code unchanged). Old page moved to `/v1/` with its `img/`.
- `/redesign/` is kept as the working copy for the check tool; root files are copies of it.
- Undo: `git revert` this commit.

## Phase 9 — 2026-12-05
- Copy proof-read. Step 7 "Test i vind og regn" now follows the model (rope end for Budsjett, close S-hooks for Vanlig).
- Shopping hint says the model choice also applies to printing.
- Reduced motion: smooth scrolling is off when the phone asks for less motion.
- Safe areas: `viewport-fit=cover` plus side padding for landscape iPhones.
- WebKit could not be installed in the build environment (download host blocked); iPhone round replaces it.
- Cache-busting v=13.

## Phase 8 — 2026-12-05
- Print stylesheet: A4, tabs/model buttons/basket/buttons/links/illustrations hidden, empty ☐ boxes on shopping rows, article numbers kept as text, diagrams max 5.5 cm and never split, only the chosen model prints.
- Result: Budsjett 4 pages, Vanlig 4, Ferdig 2; all models (none chosen) 6.
- Fixed: page content printed blank because of the screen fade-in; animations are off in print.
- Cache-busting bumped to v=12. PDFs in `docs/screenshots/phase-8/`.

## Phase 7 — 2026-12-05
- Kveld: daily "Tømt i kveld" button with time stamp; routine and reminders follow the chosen model (Ferdig variant); card types for info, warning and danger.

## Phase 6 — 2026-12-05
- Hand-drawn style birds (kjøttmeis, blåmeis, grønnfink), new "Hvorfor" veranda illustration and evening spot illustration (`tools/birds.py`).
- Removed the placeholder bird and the last references to the old PNGs.

## Phase 5 — 2026-12-05
- Redrew plan, side, wind and knot diagrams and added a chain diagram as SVG with live text (`tools/diagrams.py`); "Åpne stort" link per figure.
- Wall risk zone corrected to 1 m.
- Owner feedback: "Vis stort" opens the drawing full screen on the same page with a ✕ to close (also Escape / tap outside); no new tab.
- Owner feedback: plan drawing corrected — post in the south-east corner where the open sides meet; house wall (west) has one short tall window at the far south; north wall has the terrace door far west and a large window over the rest.

## Phase 4 — 2026-12-05
- Bygg panel: step cards with saved "Ferdig" ticks; step 4 shows the chosen model's variant inline; Ferdig model gets its own 3-step card.
- Figures with captions and image dimensions; info, danger and warning cards.

## Phase 3 — 2026-12-05
- Model choice filters the shopping list (owner decision: hide, not collapse) and scrolls to it; "Vis alle varer" toggle.
- New checklist rows: full-row tick, stacked price, separate link chip; Fyndiq 12,5" tray named correctly.
- Sticky basket bar: "X av N krysset av" and the model's sum.
- "Nullstill listen" with two-tap confirm.

## Phase 2 — 2026-12-05
- Replaced the 7-pill nav with three task tabs (Handle, Bygg, Kveld) and tab panels; hash links and saved tab.
- Model choice (Budsjett / Vanlig) as two large toggle buttons, saved per device.
- Moved Hvorfor into a disclosure in Handle; Vind into Bygg; Tre ting å huske, Hver kveld and Rotter into Kveld.
- Added `js/app.js`; inline icon sprite.
- Owner request: shopping list groups are now collapsible cards (Jula, Budsjett, Vanlig and extras open by default; the ready-made alternative closed). All disclosures open automatically when printing.
- Cache-busting `?v=N` on CSS and JS links.
- Owner request: third model "Det finnes også ferdig" (full-width button under Budsjett/Vanlig) and a "Det finnes også ferdig (Fyndiq)" group in the shopping list with two products (61 cm round collector ~182 kr; large hanging collector tray, price on Fyndiq). Replaces the old "Alternativ" card; its text is kept in the group. Tracking parameters removed from the links.

## Phase 1 — 2026-12-05
- Added `redesign/css/tokens.css` (colours, type, spacing, radius, shadows, motion, sizes) and `redesign/css/base.css` (surfaces, buttons, checklist rows, steps, header).
- Self-hosted Atkinson Hyperlegible 400/700 WOFF2 with `fonts/OFL.txt`.
- Sky header with sun and a placeholder great tit; icon sprite `img/icons.svg`.
- Checkboxes 40 px with full-row tap area; nav pills 44 px.

## Phase 0 — 2026-12-05
- Added `redesign/index.html`: unstyled copy of the live page (images borrowed from `../img/`, `noindex`).
- Added `tools/check.py`: parity, live-untouched, overflow, external hosts, totals, no-JS, tap targets, text size, contrast, print pages, weight, HTML validity.
- Added progress, open tests, backlog and this changelog.

## Before the redesign — 2026-12-05
- Mobile guide for the bird feeder catcher: first version of the page (now at `/v1/`).
- Shopping list items link to the stores' product pages.
- Redesign review, design directions, design bible and phase plan in `docs/reviews/`.

## App mode — 2026-12-13
- Installable web app: manifest.webmanifest (standalone), apple-touch-icon + 192/512 icons (blåmeis on sky with sun), iOS full-screen meta tags. Cache v=25.

## Music trimmed + favicon — 2026-12-13
- Opening the gift plays the choir for about 5 s, then fades out. No music starts on its own anywhere else; the ♪ button plays it on request.
- Added a tab icon (blåmeis) with <link rel=icon>; it was missing, so browsers showed a default icon.

## Gift music button — 2026-12-13
- Gift screen: animated arrow and "Klikk her!" point at the ♪ button (top right), which now sits above the gift screen. Pressing it starts the choir; tapping the gift fades the music out. Gift tap no longer starts music.
- Rockin' Around the Christmas Tree not used (copyrighted song and recordings).
- Song is now "We Wish You a Merry Christmas" (traditional, public domain) synthesized in code: bell melody, bass, chords, sleigh bells; 3/4, G major. Fades out when the gift opens. The Silent Night choir file stays in /audio, unused (switch with useRec in js/app.js).
- Reverted to the Silent Night choir recording (owner does not want a synthesized song without vocals). The synth stays only as a fallback. Waiting for a free recording with vocals of We Wish You a Merry Christmas.
