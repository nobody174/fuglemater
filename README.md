# Fuglemater: fuglemating uten rotter

A Norwegian-language DIY guide for hanging a tarpaulin under bird feeders, so seeds and husks are caught and rats find no food. It is a single static page, built for the author's parents' veranda, meant to be used on a phone while shopping and building, and printed if needed.

**Live site:** https://nobody174.github.io/fuglemater/ (GitHub Pages). The previous version of the page is kept at `/v1/`.

## Status

The redesign is live (swapped in on 2026-12-05). Still waiting: the owner's print test, the real-device iPhone round with the parents, and the owner's check of the bowline (pålestikk) drawing. See [docs/backlog.md](docs/backlog.md).

## Features

- **Intro:** a "Hva er dette?" box with the problem, the solution, a picture and how to use the page.
- **Model picker:** budget rope (Budsjett), regular chain (Vanlig), or a ready-made collector from Fyndiq (Ferdig). The choice is remembered and filters the shopping list, the build steps and the evening routine.
- **Handle (shopping list):** prices and article numbers from Jula, Biltema and Fyndiq, a basket bar with count and sum, and a two-tap reset. The product name links to the store; only the checkbox ticks a row.
- **Bygg (build):** step-by-step instructions with a "Ferdig" tick per step, warning cards and SVG diagrams that open full screen.
- **Kveld (evening):** a "Tømt i kveld" button that resets the next day, plus evening, morning and weekly checks.
- **Print:** a print stylesheet for the chosen model (about 4 A4 pages, 2 for Ferdig).
- **Christmas extras (1 December to 6 January):** a welcome present to unwrap (add `?gave` to the URL to force it) and "Glade jul" music with a ♪ button. Recording credits: [audio/CREDITS.md](audio/CREDITS.md).
- Readable without JavaScript. Choices and ticks are saved in the browser (localStorage). No external requests are needed to show the page.

## Run, test, deploy

- **Run:** no build step. Open `index.html`, or serve the folder with `python3 -m http.server`.
- **Test:** `python3 tools/check.py --phase N`. Needs Python with `playwright` (Chromium) and `html5validator`. It writes a report and screenshots to `docs/screenshots/phase-N/`.
- **Deploy:** push to `main`; GitHub Pages serves the repository root.
- Bump the `?v=N` query on the CSS and JS links in `index.html` after every change to those files: GitHub Pages caches files for about 10 minutes and phones otherwise mix old CSS with new HTML.

## Layout

| Path | What is there |
| --- | --- |
| `index.html`, `css/`, `js/`, `fonts/`, `img/`, `audio/` | The live page |
| `redesign/` | Redirect to the root, so old links still work |
| `v1/` | The old page, kept for reference |
| `docs/` | Progress, backlog, changelog, open tests, design review, screenshots, QR code |
| `tools/` | Python helpers: `check.py` (quality checks), `diagrams.py` (source of the SVG diagrams), `birds.py` (hand-drawn style birds and illustrations) |

## Docs

- [docs/progress.md](docs/progress.md): redesign phases 0 to 10 with check results
- [docs/backlog.md](docs/backlog.md): open work and standing decisions
- [docs/CHANGELOG.md](docs/CHANGELOG.md): what has shipped
- [docs/open-tests.md](docs/open-tests.md): tests waiting for the owner or a real device
- [docs/reviews/2026-12-fuglemater-redesign.md](docs/reviews/2026-12-fuglemater-redesign.md): design review and design bible
- [docs/doc-audit-2026-12.md](docs/doc-audit-2026-12.md): documentation audit
