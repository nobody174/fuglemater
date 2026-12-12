# Fuglemater: fuglemating uten rotter

A Norwegian-language DIY guide for feeding garden birds without feeding rats: hang a tarpaulin under the bird feeders so seeds and husks are caught and nothing is left on the ground. Built as a single static page for the author's parents' veranda, meant to be used on a phone while shopping and building, and printed if needed.

**Live site:** https://nobody174.github.io/fuglemater/ (GitHub Pages, deploys from `main`). The previous version of the page is kept at `/v1/`.

## What the page does

- **Choose a model:** budget rope, regular chain, or ready-made collector (Ferdig, from Fyndiq). The choice is remembered and filters the shopping list and the build steps.
- **Handle:** shopping list with prices and part numbers from Jula, Biltema and Fyndiq, a basket total per model, and a link chip per item.
- **Bygg:** step-by-step build instructions with a "Ferdig" tick per step, danger and warning cards (rat jump, never take the tarp down, untested ideas) and SVG diagrams (plan, chain, knot).
- **Kveld:** a big "Tømt i kveld" button for the nightly emptying routine, plus morning and weekly checks.
- **Print:** a print stylesheet, about four pages per model.
- Works without JavaScript for reading; choices and ticks are saved in the browser (localStorage).

## Layout

| Path | What is there |
| --- | --- |
| `index.html`, `css/`, `js/`, `fonts/`, `img/`, `audio/` | The live page (the redesign, swapped in on 2026-12-05) |
| `redesign/` | Redirect to the root; the root is the single source |
| `v1/` | The old page, kept for reference |
| `docs/` | Progress, backlog, changelog, open tests, design review, screenshots, QR code |
| `tools/` | Python helpers: `check.py` (quality checks per phase), `diagrams.py` (source of the SVG diagrams), `birds.py` (hand-drawn style bird SVGs) |

## Docs

- [docs/progress.md](docs/progress.md): redesign phases 0 to 10 with check results
- [docs/backlog.md](docs/backlog.md): what is left to do
- [docs/CHANGELOG.md](docs/CHANGELOG.md): what has shipped
- [docs/open-tests.md](docs/open-tests.md): tests waiting for a real device
- `docs/reviews/`: the design bible and reviews

## Status

The redesign is live. Still open: the owner's print test, the real-device iPhone round with the parents, and a few confirmations (wall distance, knot drawing). See the backlog.

## Working on it

- Run the checks with `python3 tools/check.py --phase N`.
- Bump the `?v=N` query on the CSS and JS links after every change: GitHub Pages caches files for about 10 minutes and phones otherwise mix old CSS with new HTML.
- No build step, no dependencies.
