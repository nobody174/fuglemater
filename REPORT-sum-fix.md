# Report: shopping list total follows the checkboxes

Date: 2026-12-14. Based on commit `2433f5c`.

## Root cause

`updateBasket()` in `js/app.js` used the checkboxes only for the counter. It added the price of **every** item row in the selected version to the sum, checked or not.

## How the data works

- Each item is a `.item` row in `index.html` with `data-price` and a checkbox with `data-k`.
- `data-price` is the price of the whole line, quantity included ("2 × Polypropenline" is 99,80). Nothing is multiplied again.
- The bar at the bottom (the old 566,00 kr) summed the rows of all groups belonging to the selected version.
- "Sum med presenninger" is fixed text in `index.html`: the two tarpaulins plus the Budsjett (372,10) or Vanlig (590,10) parts.
- Checked state is saved in `localStorage` as `fm-<data-k>` = `1` or `0`; the chosen version as `fm-model`. The tarpaulin rows are shared by Budsjett and Vanlig, so their ticks follow along between the two.
- "Nullstill listen" (two taps) clears every checkbox under Handle, in all versions.

## What changed

- Bottom bar: "N av M krysset av", then "Krysset av: X kr", then smaller "av totalt Y kr". Ferdig keeps "ca." on the total, as before.
- "Sum med presenninger" lines keep their label and figure, with a small "Krysset av: X kr" added below. Only the selected version's line shows it, and it is not printed.
- Sums are computed in integer øre.
- The bar already had `aria-live="polite"`, which covers the new lines.
- Cache version of `app.js` and `base.css` raised to `?v=30`.
- No prices or existing content changed.

## Test results

Automated run in installed Chrome and Edge at 390 px width, against prices entered by hand in the test: 36 of 36 checks passed in each.

| Step | Budsjett | Vanlig | Ferdig |
| --- | --- | --- | --- |
| Nothing, one, several, all checked, one unchecked | pass | pass | pass |
| Reload, switch version and back | pass | pass | pass |
| Other versions' items ticked with "Vis alle varer" (not counted) | pass | pass | pass |
| Reset (one tap does nothing, two give 0,00 kr), reload after reset | pass | pass | pass |
| "av totalt" equals the old total | 372,10 kr | 590,10 kr | ca. 566,00 kr |

`tools/check.py`: all gating checks pass. Print length is 6 pages against a limit of 4, the same as in the phase 14 report, so not caused by this change.

Not tested:

- **iPhone / Safari:** WebKit could not start on the test computer. Please check once on a phone.
- **HTML validation:** `html5validator` is blocked by Windows Application Control on the test computer.

## Redesign copy

No change needed. `redesign/` only redirects to the main page, and no separate `fuglemater-redesign` repository was found. The archived page in `v1/` was not touched.
