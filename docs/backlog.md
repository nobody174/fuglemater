# Backlog

- Phase 3: replace `<div>` inside `<label>` with `<span>` (HTML validity).
- Phase 5: confirm with owner: wall distance 1 m; correct bowline drawing.
- Phase 9: run checks in WebKit if it can be installed; otherwise rely on iPhone tests.
- Check tool: totals check activates when the page exposes `[data-total]` (phase 3); adjust selectors then.
- Every phase: bump `?v=N` on the CSS/JS links in `redesign/index.html` (GitHub Pages caches files ~10 min; phones otherwise mix old CSS with new HTML). Found by owner on iPhone in phase 2.
- Phase 3: model "ferdig" must show only the Fyndiq group (hide Jula and Biltema lists) and Bygg must say no build is needed except hanging from one hook per feeder. Price of the large Fyndiq tray is unknown (Fyndiq blocked fetching) — owner to fill in.

- Print with no model chosen is 6 pages (all models). Accepted: choose a model first. Could add a print hint.

- Owner to confirm rope lengths (from the old page): A 170, B/D 180, C 160 cm. A hangs highest, so its rope should be shortest and C longest (chain lengths already follow that: A 100, B/D 110, C 120).

- After swap: root and `/redesign/` are duplicates. Either point check.py at the root and make `/redesign/` a redirect, or copy redesign → root on each change.
- Rope/chain lengths: owner says dad measures on site anyway; numbers stay as they are.
