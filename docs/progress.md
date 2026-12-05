# Progress — Fuglemater redesign

Design bible: `docs/reviews/2026-12-fuglemater-redesign.md` (Part 3 is binding).
Check tool: `python3 tools/check.py --phase N` (base for live-untouched: `b27de8a`).

| # | Phase | Status | Check (gating / reported findings) |
|---|---|---|---|
| 0 | Checks and scaffold | waiting for real-world test | gating 0 · tap 72 · text 8 · contrast 0 · print 5 p · weight 646 kB · html 12 |
| 1 | Foundation | not started | |
| 2 | Shell and tabs | not started | |
| 3 | Handle | not started | |
| 4 | Bygg | not started | |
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
