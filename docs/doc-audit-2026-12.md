# Documentation audit — December 2026

Audit date: 2026-12-12. Compared all Markdown files with the code and git history. Only Markdown files were changed.

## Mismatches found and fixed

1. README did not mention the Christmas welcome gift or music, both live in `index.html` and `js/app.js`.
2. README said each shopping item has a link chip. Since 2026-12-05 the product name is the link.
3. README listed the wall distance as waiting for confirmation; `docs/progress.md` records the owner approving the phase 5 facts.
4. Backlog held finished work: `<div>` inside `<label>`, the Ferdig filtering, the totals check, the print hint and the root vs `/redesign/` duplicate.
5. Backlog told you to bump `?v=N` in `redesign/index.html`; the only copy is `index.html`.
6. Backlog asked for rope lengths to be confirmed while also recording that the numbers stay.
7. Open tests still listed phase 0 to 7 items the owner had signed off, several describing replaced behaviour (unstyled `/redesign/` preview, link arrow, "Åpne stort" instead of "Vis stort").
8. CHANGELOG was oldest first and lacked the first page version, the store links, the design review, the QR code and the `?gave` parameter.
9. `docs/progress.md` gave `b27de8a` as the live-untouched base; `tools/check.py` uses `5c4bc1a`.
10. README did not say what the check tool needs (`playwright`, `html5validator`).

## Noticed in code, not changed

- `index.html` still has the comment "Redesign preview" and `<meta name="robots" content="noindex">` on the live page.

## Unverified

- Print page counts were not re-measured after the last layout changes (`tools/check.py` was not run).
- Store prices and links were not checked against the shops.
