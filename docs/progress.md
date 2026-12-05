# Progress — Fuglemater redesign

Design bible: `docs/reviews/2026-12-fuglemater-redesign.md` (Part 3 is binding).
Check tool: `python3 tools/check.py --phase N` (base for live-untouched: `b27de8a`).

| # | Phase | Status | Check (gating / reported findings) |
|---|---|---|---|
| 0 | Checks and scaffold | done (owner OK 2026-12-05) | gating 0 · tap 72 · text 8 · contrast 0 · print 5 p · weight 646 kB · html 12 |
| 1 | Foundation | done (owner OK 2026-12-05) | gating 0 · tap 11 · text 0 · contrast 0 · print 7 p · weight ~680 kB · html 12 |
| 2 | Shell and tabs | done (owner tested 2026-12-05; cache fix, collapsible groups, 3rd model added) | gating 0 · tap 11 · text 0 · contrast 0 · print 7 p · weight ~690 kB · html 11 |
| 3 | Handle | done (owner OK 2026-12-05) | gating 0 · tap 0 · text 0 · contrast 0 · print 8 p · weight ~700 kB · html 0 |
| 4 | Bygg | waiting for real-world test | gating 0 · tap 0 · text 0 · contrast 0 · print 9 p · weight ~700 kB · html 0 |
| 5 | Diagrams | not started | |
| 6 | Birds and art | not started | |
| 7 | Kveld | not started | |
| 8 | Print | not started | |
| 9 | Polish and real-device round | not started | |
| 10 | Swap (only when owner asks) | not started | |

## Baseline notes (phase 0)
- Reported findings are the unstyled copy; later phases may not increase them and
  should bring tap, text, print, weight and html to 0 by phase 9.
- HTML validity: the live page puts `<div>` inside `<label>` (12 errors). Fix in
  phase 3 by using `<span>` blocks in checklist rows.
- Weight: 646 kB comes from the borrowed PNGs in `../img/`; replaced by SVG in phase 5.
- WebKit is not installed in the check environment; only Chromium is checked. Real
  iPhone tests cover Safari.

## Phase 1 notes
- Tap findings 72 → 11: the remaining 11 are item-name links (fixed in phase 3 by moving links to chips).
- Text size 8 → 0.
- Print pages 5 → 7 (larger type, no print stylesheet yet). Accepted: print is phase 8. Finding count unchanged (1).
- Weight +35 kB from the two WOFF2 fonts.

## Phase 2 notes
- Tabs: `<a role="tab" href="#id">` so they scroll to the section without JS; JS turns them into real tabs (arrow keys, hash, saved in `fm-tab`). Old anchors (#rutine, #vind …) open the tab that holds them.
- Model choice saved as `fm-model`, shown on Handle and Bygg, hidden on Kveld. Filtering the lists by model is phase 3.
- Icon sprite inlined in the page (external `<use>` fails on file:// and older Safari).
- Print: hidden panels are forced visible in print so nothing is lost before phase 8.
- HTML 12 → 11: only the `<div>` in `<label>` errors remain (phase 3).
- Bible correction: "Hvorfor" lives in a `<details>` and is collapsed without JS too; its text holds no prices, so parity is unaffected.

## Phase 3 notes
- Owner decision: choosing a model hides the other models' groups (not just collapses them) and jumps to the list; "Vis alle varer" brings everything back.
- Three models: budsjett, vanlig, ferdig (Fyndiq). Ferdig shows only the Fyndiq group; its sum is "ca. 182 kr + brett" because the 12,5" tray price is unknown.
- Row layout: checkbox | name, details, price stacked; link is a separate 44 px chip. Item names are no longer links.
- Check tool: totals now read the basket bar per model and verify the filter.
- Tap targets 11 → 0, HTML errors 11 → 0. Print 8 pages (phase 8).

## Phase 4 notes
- Bygg follows the chosen model: step 4 shows only rope (Budsjett) or chain (Vanlig); with no model both show. Ferdig replaces the build with 3 short steps (hang under the feeder, check height, empty every evening) written from rules already in the guide.
- Each step has a "Ferdig" tick (saved as fm-step-N); a done step gets a pine stripe and ✓ in its badge (CSS :has, Safari 15.4+).
- Facts as sky info card, rat jump and "aldri tau ned" as danger cards, "ikke testet" as amber warning card.
- Bible addition: muted text is not allowed on sky (4.33:1); notes on sky use the text colour.
- Print 8 → 9 pages (step ticks). Phase 8.
