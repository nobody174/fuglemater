# Fuglemater redesign — review and directions

> Historical document, written before the build. The redesign it describes is now the live page at the repository root; current state is in [../progress.md](../progress.md).

Date: 2026-12-05 · Repo: `nobody174/fuglemater` · Reviewed commit: `b27de8a`
Status: **Parts 1–3 done. Chosen direction: B "Verandakort" + C colour/light + A hand-drawn birds.**

Method: read `index.html` (11.6 kB, inline CSS + 1 small script), viewed all 5 images
at full size, rendered the page headless at 390 × 844 (iPhone width) and to A4 PDF,
and ran a tap-target scan. No real iPhone test was possible.

---

## PART 1: UNDERSTAND AND REVIEW

### 1. What it is, section by section

| # | Section | What it does | Serves job | Verdict |
|---|---------|--------------|-----------|---------|
| – | Header | Dark green band, title, one-line promise | – | Clear, but takes the whole first screen with the menu and gives no "start here" |
| – | Sticky nav | 7 pill links, scrolls sideways | all | Works, but the last pills are hidden off-screen and nothing shows there are more |
| 1 | Hvorfor | Problem + solution in 2 short paragraphs, big illustration | context | Good text. Illustration labels are ~5 px tall at 390 px: unreadable |
| 2 | Velg modell | Two cards: Budsjett 372 kr, Vanlig 590 kr | Job 1 | Cards look like info, not like a choice. Choosing does nothing |
| 3 | Handleliste | Jula list + Budget list + Regular list, checkboxes, links, totals | Job 2 | All the right data, but both models are always shown, so the shop list is twice as long as needed. Item names wrap into 3 lines of underlined link text |
| 3b | Tillegg / alternativ | Tools you need, optional pipe, Fyndiq ready-made catcher | Job 2 | Useful, but the alternative sits inside the shopping list and competes with it |
| 4 | Bygging | Plan drawing, side drawing, 7 numbered steps, then model-specific step 4 (rope with knot drawing, chain) | Job 3 | Steps are good. Step 4 is split away from step 4 and both variants are shown |
| 5 | Vind | Drawing + 2 bullets, "not tested" warning | Job 5 | Fine |
| 6 | Hver kveld | 4 short steps + weekly routine | Job 4 | The most repeated job is buried 7 screens down |
| 7 | Rotter | 3 fallback actions, legal note on rat poison | Job 5 | Fine |
| 8 | Tre ting å huske | Summary card | all | Good; strong candidate for the top or for print |

Page is 9 300 px tall at 390 px wide (about 11 phone screens). A4 print: 8 pages.

### 2. UX review

- **First use:** the parents land on a title and a paragraph about why. The first decision they must make (which model) looks like a price tag, not a button. Nothing says "start here, then go to the shop".
- **In the shop (hardest moment 1, one hand, trolley):** they must scroll past the Jula list and find *their* model's list among two near-identical lists. Checkboxes are 28 px (under the 44 px minimum). Item text is a link, so a slightly-off tap on the name opens biltema.no instead of ticking the box — the worst possible mistake here. The total is at the bottom of the list, not visible while ticking.
- **On the veranda (hardest moment 2, gloves, ladder):** steps are readable, but the rope/chain detail for step 4 lives below step 7. The drawings are too small to read on a phone (plan labels, knot labels). No way to keep your place.
- **Every evening:** the 2-minute routine is section 6 of 8. It should be one tap from the top, or the default view after setup.
- **Navigation:** 7 pills of which 3–4 are visible; there is no "you are here". Anchors work.
- **Empty and error states:** none needed for content. Checkbox state is saved in localStorage (good), but there is no "reset list" and the bucket appears in both lists with separate checkboxes.
- **Small screen:** no horizontal overflow (scrollWidth 390). Tap targets under 44 px: all 7 nav pills (41 px) and all 11 checkboxes (28 px).
- **Print:** no print stylesheet. 8 A4 pages, the sticky nav prints, cards and the dark header waste ink, images can split.

### 3. Visual review

- **Identity:** calm, competent, "Nordic garden" (forest, paper, amber). It is pleasant but generic; nothing says *birds* or *home* except the first illustration.
- **Hierarchy:** H2 Georgia headings are strong; inside cards everything is the same weight, so prices, names and art. numbers compete.
- **Type:** body 19 px system sans (good). Georgia + system sans is a safe pair, but Georgia on iOS renders thin at 27 px.
- **Colour:** contrast is fine (muted #4A5A52 on paper 6.5:1; moss links on white 6.4:1). Amber is only used for step numbers.
- **Spacing:** generous and consistent (16–18 px card padding). Good.
- **Imagery:** two styles mixed. `illustrasjon.png` is a friendly flat illustration with birds; `plan`, `side-lavt`, `vind`, `knute` are technical diagrams. All are 1520 px wide PNGs with text baked in, so text becomes ~4–6 px on a phone. Several labels overlap lines (chains through "Åpent brett"/"Nøtteautomat", "2,0 m" struck through, "A"/"C" sitting on the rope in the side view). Total image weight 637 kB, no WebP, no width/height attributes.
- **Consistency:** cards, steps and lists share one radius and shadow. Good.

### 4. Major weaknesses (ranked by harm to the user)

1. **Shop list mixes both models** and links the item name → wrong taps and a long scroll in the shop.
2. **Unreadable diagrams on a phone** (baked-in text, too wide, overlapping labels) → the build depends on them.
3. **Checkboxes and nav under 44 px** → hard with gloves or one hand.
4. **Model choice is not a choice** → the page cannot tailor itself.
5. **Evening routine is buried** → the only job done every day is the hardest to reach.
6. **No print layout** → 8 messy pages for the kitchen copy.
7. **Step 4 split from its variants**, and generic identity with no warmth of "my parents' birds".

### 5. Strengths to keep

- The content: short sentences, concrete measurements, honest "not tested" notes, the legal rat-poison note.
- Prices with "last checked" date and store-specific article numbers and links.
- Saved checkbox state (localStorage), works offline-ish, no dependencies, tiny HTML.
- Calm palette and generous spacing; large body text.
- The "Tre ting å huske" summary.

### Contradictions between brief and material

- Brief says "content is good". Mostly true, but the diagrams contain small inconsistencies: `plan.png` legend says "1 m nær veggen: risiko" while the drawn zone is labelled 0,5 m; the text says "hold gjerne 1 m til vegg". The redesign will redraw diagrams and must use one value (owner to confirm: 1 m).
- `knute.png` step 1 is labelled "pålestikk" but shows a squiggle, not a bowline. Redraw.
- Brief says "Budget 372 kr / Regular 590 kr". Both totals **include** both tarps (99,90 + 29,90). Correct, but the page must make clear the Jula items are shared, so nobody buys tarps twice.

---

## PART 2: DIRECTIONS

All three keep the same content and Norwegian text, run on plain HTML/CSS with
self-hosted OFL fonts (no CDN), and share one structural fix (engineer's note):
**the model choice becomes a real toggle** (stored in localStorage, readable without JS
because both lists remain in the HTML) that filters the shopping list and build step 4.
Diagrams are redrawn as **SVG with live HTML text** so labels scale and print sharply.

Sketches: `docs/reviews/sketches/` (one SVG per direction, plus `directions-overview.png`).

### Direction A — "Hagedagbok" (garden notebook)

**Concept.** The guide feels like a page from a well-kept garden notebook that a handy
neighbour wrote for you. Warm off-white paper, ink-green line drawings, a serif with
character for headings, small hand-drawn birds in the margins (great tit, blue tit,
greenfinch — the birds already in the illustration). Lists look like a notebook with
roomy rows. Warmth first, structure second.

**Mood:** warm, homely, crafted, gentle, personal.

| Colour | Hex | Role |
|---|---|---|
| Paper | `#FBF6EA` | page background |
| Card | `#FFFFFF` | list rows, cards |
| Ink | `#2B2A24` | body text (13.3:1 on paper) |
| Moss | `#3F6B4A` | primary, selected model, checked box (5.7:1 on paper) |
| Rowan | `#B5452C` | warnings, "don't" (5.1:1) |
| Straw | `#F2D27A` | highlights, bird bellies, step numbers |
| Pencil | `#6B6658` | secondary text (5.3:1) |
| Line | `#D9CFB8` | dividers, card borders |

**Type:** Fraunces (headings, SIL OFL) + Source Sans 3 (body, SIL OFL).
**Shapes:** soft 6 px corners, hand-drawn wavy dividers, thin ink outlines.
**Imagery:** line-art illustrations with flat colour fill, slightly irregular stroke.
**Key screen (shopping list):** title "Handleliste" with a small great tit, pill toggle
Budsjett/Vanlig, store headings in italic serif, 64 px rows with a 32 px box (64 px
tap area), item name plain text and a small "se vare ↗" link at the end, sticky bottom
bar in moss: "2 av 6 krysset av · Sum 372,10 kr".
**Good for this brief:** warm and personal, parents will like it, prints beautifully.
**Bad:** decoration can creep in and steal space; the serif is less legible in
small sizes and in the shop at arm's length.

Image prompts:
1. *Hero, 1600 × 900 (16:9):* "Flat vector illustration in a hand-drawn ink line style, a covered wooden veranda in a Norwegian garden in winter, three bird feeders hanging from a roof beam, a great tit, a blue tit and a greenfinch eating, a light blue tarp hanging horizontally underneath catching falling seeds, warm off-white paper background, ink green outlines, muted straw yellow and moss green fills, no text, calm and homely."
2. *Texture, 1024 × 1024 (1:1, tileable):* "Seamless subtle paper texture, warm off-white, very faint fibres and speckles, low contrast, suitable as a website background, no objects, no text."
3. *Icon sample, 512 × 512 (1:1):* "Single hand-drawn line icon of a great tit sitting, ink green outline with straw yellow belly fill, flat, slightly irregular stroke, transparent background, no text."

### Direction B — "Verandakort" (task cards) — recommended

**Concept.** A practical tool, not a brochure. The page opens with three big task
buttons — **Handle · Bygg · Kveld** — that match the three real situations in the brief.
Each shows only what is needed right now, for the chosen model. High contrast, very
large touch targets, a sticky total in the shop, and step cards you can tick off on the
veranda. Warmth comes from one friendly illustration per task and the birds in the
header, not from decoration.

**Mood:** clear, sturdy, confident, friendly, outdoor-proof.

| Colour | Hex | Role |
|---|---|---|
| Spruce | `#0F4D3A` | primary, header, selected (9.8:1 with white) |
| Night | `#10231B` | body text (16.4:1 on white), sticky bar |
| Snow | `#FFFFFF` | cards |
| Frost | `#F3F5F1` | page background |
| Signal | `#FFD23F` | active task, focus ring, "in basket" count (Night on Signal 11.4:1) |
| Slate | `#4D5B54` | secondary text (7.1:1 on white) |
| Lingon | `#B3261E` | warnings, "don't" (6.5:1 on white) |
| Sky | `#CFE3EE` | tarp in diagrams, info cards |
| Line | `#DCE3DD` | dividers |

**Type:** Atkinson Hyperlegible (headings and body, SIL OFL, designed for low vision
readers by the Braille Institute) — one family, weights 400 and 700.
**Shapes:** 14 px radius cards, 12 px radius buttons, thick 3 px outlines on
interactive things, no shadows except the sticky bar.
**Imagery:** flat, simple, rounded illustrations; diagrams in the same palette with
large live labels; icons 2.5 px stroke.
**Key screen (Handle):** task bar with "Handle" in Signal yellow; model toggle as two
large buttons with ✓; lists per store ("JULA – begge modeller" first, then "BILTEMA
TØNSBERG – Budsjett"); each row 76 px, 40 px checkbox with full-row tap to tick, name
in bold, size and art. no. below, price right-aligned; the link is a separate
"Se varen ↗" button inside the row, out of thumb path; sticky bottom bar in Night:
"3 av 6 i kurven · Sum 372,10 kr" plus "Nullstill" in a menu.
**Good for this brief:** solves the top 5 weaknesses directly, best for gloves and one
hand, best for the evening routine, simple to build and test.
**Bad:** less charm than A; risks feeling like an app instead of a gift from a son;
needs a little JS for tabs (must still read fine without it).

Image prompts:
1. *Hero, 1600 × 900 (16:9):* "Clean flat vector illustration, rounded friendly shapes, a covered veranda with two bird feeders hanging from a roof beam, a great tit and a blue tit, a light sky-blue tarp hanging level below them catching seeds, deep spruce green and white palette with a sunny yellow accent, plain light grey-green background, no text, no outlines, simple and calm."
2. *Pattern, 1200 × 400 (3:1, tileable horizontally):* "Seamless minimal pattern of small sunflower seeds and seed husks scattered sparsely, flat spruce green and pale yellow shapes on a very light grey-green background, low contrast, no text."
3. *Icon set sample, 512 × 512 (1:1):* "Three flat rounded icons side by side on a transparent background: a shopping basket, a drill, a crescent moon with a bucket; thick 2.5 px stroke in deep spruce green with a sunny yellow fill accent, consistent style, no text."
4. *Spot illustration, 800 × 600 (4:3):* "Flat vector illustration of a person in work gloves emptying a light blue tarp into a bucket at dusk under a veranda roof, warm lamp light, deep spruce green and white palette with yellow accent, rounded shapes, no text."

### Direction C — "Vinterlys" (Nordic winter light)

**Concept.** Quiet and soft, like a winter morning at the window. Pale blue sky shape
at the top, cream paper below, big rounded cards that form a 4-step journey
(Velg modell → Handle → Bygg → Hver kveld). Flat geometric birds. Calm above all.

**Mood:** calm, airy, soft, seasonal, gentle.

| Colour | Hex | Role |
|---|---|---|
| Cream | `#F4F1EA` | page |
| Sky | `#DCE6EC` | header shape, info cards |
| Deep slate | `#1E2A33` | text (13.0:1) |
| Pine | `#2F5D50` | primary, step badges (6.6:1 with cream) |
| Fjord | `#3E6A8A` | links (5.1:1) |
| Fog | `#5E6B73` | secondary text (4.9:1) |
| Ember | `#C9772E` | accent only, **not for text** (3.0:1) |
| Sun | `#F7E3B8` | decorative sun, highlights |

**Type:** Nunito (SIL OFL), 400/800.
**Shapes:** 28 px radius pill cards, wavy section edges.
**Imagery:** flat geometric birds made from circles and triangles, soft gradients.
**Key screen (start):** sky header with sun, title, four large rounded step cards
numbered 1–4, the fourth (evening) in Ember.
**Good:** very calm, pleasant, seasonal.
**Bad:** soft contrast tempts weak secondary text; round pill cards waste width on a
390 px screen; journey feels linear when the evening task is a daily loop; most generic
of the three.

Image prompts:
1. *Hero, 1600 × 900:* "Flat geometric illustration, a great tit made of simple circles and triangles sitting on a feeder, pale winter sky blue background with a soft cream sun, pine green and slate accents, minimal, calm, no text."
2. *Texture, 1600 × 300 (16:3):* "Soft wavy horizon band, pale winter blue fading into cream, subtle grain, no objects, no text."
3. *Icon sample, 512 × 512:* "Flat geometric icon of a bird feeder with a small round bird, pine green and cream, rounded shapes, transparent background, no text."

### 7. Recommendation

**Creative director:** pick **B "Verandakort"**. The brief's users are in a shop, on a
ladder with gloves, and at the door every evening; B is the only direction built around
those three moments. A is the warmest and the best print, C is the calmest, but both
are styling on top of the old structure.
**UX lead:** B's task bar (Handle · Bygg · Kveld) plus the model toggle fixes weaknesses
1, 3, 4 and 5 by itself.
**Accessibility lead:** B has the highest contrast and one legibility-first font.
**Art director:** if B feels too cold, the one allowed mix is **B structure and palette
with A's hand-drawn bird illustrations** ("B + A-birds"). Nothing else should be mixed.
**Producer:** B is also the cheapest to build and verify (one font, flat SVGs, simple JS).

**Owner: pick A, B, C, or "B + A-birds".** Part 3 (design bible, section redesign,
assets, phase plan, master prompt) follows after your choice.

---

## PART 3: DESIGN BIBLE AND PLAN

### Owner's choice

**B "Verandakort" structure** (Handle · Bygg · Kveld, model toggle, big targets, sticky
total) **+ C "Vinterlys" colour and light** (cream page, pale winter-sky header, pine,
warm sun) **+ A "Hagedagbok" hand-drawn birds** (ink-line birds with flat fills).
Working name: **"Vinterverandaen"**.

**Creative director's rules for the mix (no drift):**
- Structure, components, type and sizes come from B. Nothing from C's pill cards or
  linear 4-step journey.
- Colour, background light and the sky/sun header shape come from C. C's Ember is
  replaced by a darker **Amber** that is only ever a fill behind dark text.
- Hand-drawn style is used **only for birds** (and the hero scene). Diagrams stay clean
  and technical, in the same palette. No wavy dividers, no paper texture.

### 8. Design bible

#### Tokens

Colours (contrast measured, WCAG 2.x):

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `--c-page` | `#F4F1EA` | page background (cream) | text on it 13.0:1 |
| `--c-card` | `#FFFFFF` | cards, list rows, steps | text 14.6:1 |
| `--c-sky` | `#DCE6EC` | header sky shape, info cards, tarp in diagrams | text 11.6:1; pine 5.9:1 |
| `--c-text` | `#1E2A33` | body text, sticky bar background | — |
| `--c-primary` | `#2F5D50` | pine: buttons, selected model, checked box, step numbers | white on it 7.5:1; on cream 6.6:1 |
| `--c-link` | `#3E6A8A` | fjord: product links | on white 5.8:1 |
| `--c-muted` | `#5E6B73` | secondary text (art. nos., notes) — on white only where possible | on white 5.5:1; on cream 4.9:1 |
| `--c-sun` | `#F7E3B8` | sun disc, active task tab, highlights | text on it 11.6:1; on dark bar 11.6:1 |
| `--c-amber` | `#E9A23B` | focus ring, "not tested" stripe, bird accents; **never text colour** | text on it 6.8:1 |
| `--c-danger` | `#A8322A` | warnings, "Aldri…" | on white 6.7:1 |
| `--c-line` | `#DDE2DF` | dividers, card borders (decorative) | — |

Type (Atkinson Hyperlegible, one family):

| Token | Size / line | Weight | Use |
|---|---|---|---|
| `--t-display` | 30 / 1.15 | 700 | page title |
| `--t-h2` | 26 / 1.2 | 700 | panel titles |
| `--t-h3` | 21 / 1.25 | 700 | store names, step titles |
| `--t-body` | 19 / 1.5 | 400 | all body text (floor 18) |
| `--t-small` | 16 / 1.4 | 400 | art. numbers, notes (floor 16, never less) |
| `--t-price` | 20 / 1 | 700 | prices, totals (tabular numbers) |

Spacing: `--s-1` 4, `--s-2` 8, `--s-3` 12, `--s-4` 16, `--s-5` 24, `--s-6` 32, `--s-7` 48 px.
Radius: `--r-sm` 8 (checkbox), `--r-md` 12 (buttons), `--r-lg` 16 (cards), `--r-xl` 28 (header sky curve only).
Shadows: `--sh-card` `0 1px 3px #1E2A331F`; `--sh-bar` `0 -4px 16px #1E2A3326` (sticky bar only).
Motion: `--m-fast` 120 ms (press, check), `--m-base` 200 ms (tab switch). All motion off under `prefers-reduced-motion`.

#### Fonts

- **Atkinson Hyperlegible** Regular 400 and Bold 700, WOFF2, self-hosted in
  `redesign/fonts/`, with `OFL.txt` committed. Source: the official Braille Institute
  release / Google Fonts repo (SIL Open Font License 1.1).
- `font-display: swap`; fallback stack `-apple-system, system-ui, "Segoe UI", sans-serif`.
- Prices use `font-variant-numeric: tabular-nums`.

#### Frames and surfaces (three tiers only)

1. **Page** — cream. Everything sits on it.
2. **Card** — white, `--r-lg`, `--sh-card`. List groups, steps, routine, model buttons.
3. **Info card** — sky fill, no shadow. Tips, "slik henger den", Jula pickup note.
   Variant **warning**: white card with a 6 px amber left stripe (not tested) or danger
   left stripe ("Aldri tau ned til bakken").
Plus two fixed elements: the **sky header** (C's curved shape with sun and birds) and
the **sticky bottom bar** (dark, Handle tab only).

#### Components (all states)

| Component | Default | Pressed | Focus | Selected / checked | Disabled / empty |
|---|---|---|---|---|---|
| **Task tab** (Handle/Bygg/Kveld) — 56 px high, 1/3 width, icon + label | white, pine outline 2 px, pine text | scale .98, `--m-fast` | 3 px amber ring, 2 px offset | sun fill, text-colour label, 3 px text-colour bottom bar, `aria-selected="true"` | — |
| **Model button** (Budsjett/Vanlig) — ≥ 64 px high, half width | white, pine 2 px outline, name + "372 kr · tau" | darker outline | amber ring | pine fill, white text, ✓ before name, `aria-pressed="true"` | — |
| **Primary button** | pine fill, white text, 52 px | darker pine `#24483E` | amber ring | — | 40 % opacity, no pointer |
| **Secondary button** | white, pine outline | pine 8 % tint | amber ring | — | as above |
| **Danger text button** ("Nullstill listen") | danger text, no fill, underline | danger 8 % tint | amber ring | — | confirm with native `confirm()` is **not** used; 2-tap pattern: first tap changes label to "Trykk igjen for å nullstille" for 4 s |
| **Checklist row** — full row is the label, ≥ 76 px | white, 40 px box with 3 px pine border | row tint sky | amber ring on row | box pine with white ✓, text 45 % opacity, no strike-through (hard to read) | — |
| **Product link** | separate 44 × 44 px "↗" chip inside row, right side under price, fjord | tint | amber ring | — | — |
| **Step card** | white, pine number badge 40 px, title h3, body | — | amber ring | "Ferdig" checkbox at bottom: card gets pine left stripe and badge ✓ | — |
| **Sticky total bar** | text-colour bg, sun label "3 av 6 i kurven", white "Sum 372,10 kr" | — | — | — | when 0 ticked: "Trykk på en vare når den er i kurven" |
| **Info / warning card** | see tiers | — | — | — | — |
| **Diagram figure** | white card, SVG full width, live text ≥ 16 px rendered size, caption | tap opens the SVG full-screen (plain link to the .svg file) | amber ring | — | — |

Project-specific behaviour:
- Model choice stored as `fm-model` in localStorage (default: none → both lists shown
  with a prompt "Velg modell først"). Items not in the chosen model are hidden with
  `hidden` in the Handle list and in step 4. Without JS everything is visible.
- Shared items (both tarps, bucket) have **one** checkbox key, shown once under
  "Jula – begge modeller" and "Biltema – begge modeller".
- Tab choice stored as `fm-tab`; URL hash `#handle`, `#bygg`, `#kveld` opens a tab
  (so a QR/bookmark can open straight into Kveld).
- Totals computed from `data-price` on rows; must equal the published sums
  (372,10 and 590,10).

#### Imagery

- **Birds (hand-drawn, from A):** ink-line (`--c-text` stroke, 2–3 px, slightly
  irregular) with flat fills from the palette (sun, sky, pine, amber). Species: great
  tit (kjøttmeis), blue tit (blåmeis), greenfinch (grønnfink). Used in the header, one
  per task tab empty/intro state, and in the hero. Max 4 birds on the page.
- **Diagrams (technical):** redrawn as SVG, flat, palette colours, 2 px strokes,
  **labels as SVG `<text>` in Atkinson Hyperlegible**, viewBox designed for 360 px width
  (portrait or square, not wide). One idea per diagram.
- Formats: SVG for birds and diagrams; WebP (with PNG fallback not needed — iOS 14+)
  for any raster hero. Every `<img>` has width/height and `alt` in Norwegian.
- Naming: `redesign/img/<kind>-<subject>.svg`, e.g. `bird-kjottmeis.svg`,
  `diagram-plan.svg`, `diagram-side.svg`, `diagram-vind.svg`, `diagram-knute-1..4` (or one
  stacked `diagram-knute.svg`), `diagram-kjetting.svg`, `hero-veranda.svg|webp`.
- Sources: generated or hand-made sources go in `redesign/img/src/` (not linked).
- Model variants: step-4 diagram is `diagram-knute.svg` (Budsjett) vs
  `diagram-kjetting.svg` (Vanlig), toggled with the model.

#### Icons, logo, motion

- Icons: 24 px, 2.5 px stroke, rounded caps, pine. Set: basket (Handle), drill (Bygg),
  moon + bucket (Kveld), external-link ↗, check, warning triangle, info "i".
  Inline SVG, `aria-hidden="true"` with visible text beside them.
- No logo. The title plus a small great tit in the header is the identity.
- Motion: tab switch fade 200 ms; checkbox tick 120 ms. Nothing else moves.

#### Accessibility and readability

- Body ≥ 18 px (19 used), small text ≥ 16 px, nothing smaller anywhere (including SVG
  labels at 360 px width).
- Tap targets ≥ 44 × 44 px; list rows and tabs ≥ 56 px; 8 px minimum gap between targets.
- Contrast ≥ 4.5:1 for all text, ≥ 3:1 for borders of controls.
- Real `<input type="checkbox">` inside `<label>`; tabs use `role="tablist"`/`tab`/`tabpanel`
  with arrow-key support; model buttons are `<button aria-pressed>`.
- Visible focus everywhere (amber ring). `lang="nb"`.
- Works without JS (all panels visible, in order). Works offline once loaded.
- Phone rules: designed at 360–430 px; max content width 640 px on larger screens; no
  horizontal scroll; sticky bar respects `env(safe-area-inset-bottom)`.
- Print rules: see section 9 "Print".

#### Do / don't

Do: show only the chosen model · keep one action per row · keep the "not tested" notes ·
use live text in diagrams · keep prices right-aligned and tabular · test with gloves.
Don't: link the item name · use amber or sun as text colour · add decoration outside
the header · use text under 16 px · use wide landscape diagrams · touch the live page.

#### Must keep (from the brief)

All content, prices, item numbers and product links; both models (Budsjett 372 kr,
Vanlig 590 kr); the tick-off checkboxes; all sections (hvorfor, velg modell,
handleliste, bygging, vind, hver kveld, rotter, tre ting å huske); the "last checked"
date; the legal rat-poison note; the "ikke testet" notes; the original live page until
the owner approves; the same public URL.

### 9. Section-by-section redesign

New information architecture (top to bottom):

```
┌─────────────────────────────┐
│ SKY HEADER  ☀  🐦(hand-drawn)│  title, 1-line promise
├─────────────────────────────┤
│ [Handle] [ Bygg ] [ Kveld ] │  sticky task tabs (56 px)
├─────────────────────────────┤
│ Model: [✓ Budsjett][Vanlig] │  global, under tabs, Handle+Bygg only
├─────────────────────────────┤
│  … active panel …           │
└─────────────────────────────┘
```

Moves: "Hvorfor" becomes a short intro card at the top of **Handle** (collapsed
`<details>` "Hvorfor gjør vi dette?" with the illustration). "Velg modell" becomes the
global toggle. "Tre ting å huske" goes to the top of **Kveld** and the end of print.
"Vind" moves into **Bygg** after step 7. "Rotter" goes to the end of **Kveld**.
"Alternativ: ferdig oppsamler" moves to the end of **Handle** as an info card.
Removed: the 7-pill scrolling nav (replaced by 3 tabs). Nothing else removed.

#### Handle (most important, full detail)

```
┌─────────────────────────────┐
│ ▸ Hvorfor gjør vi dette?    │ details (closed)
│ Priser inkl. mva. Sjekket   │ small, muted
│ 29.11.2026                  │
├─ JULA · begge modeller ─────┤ h3 + store icon
│ ☐ Presenning 3 × 2 m  99,90 │ row 76 px; name bold
│   Under alle materne  [↗]   │ note + link chip
│ ☐ Presenning 2 × 1,5 m 29,90│
│   Liten, til test først [↗] │
│ ⓘ «Hent i butikk» på jula.no│ sky info card
├─ BILTEMA TØNSBERG ──────────┤
│ ☐ 2 × Polypropenline  99,80 │ only Budsjett items
│   8 mm × 10 m · 25-1623 [↗] │
│ ☐ 2 × Øyeskrue 6×80   53,80 │
│ ☐ 2 × Karabinkrok     43,80 │
│ ☐ 1 × Plastbøtte 10 l 44,90 │
│ (Vanlig: kjetting, S-krok…) │
├─────────────────────────────┤
│ Dette trenger dere i tillegg│ card: tools, optional pipe
│ Alternativ: ferdig oppsamler│ info card (Fyndiq)
│ Nullstill listen            │ danger text button
├═════════════════════════════┤
│ 3 AV 6 I KURVEN             │ sticky dark bar
│ Sum 372,10 kr               │ (sum of chosen model)
└─────────────────────────────┘
```
Empty state (no model chosen): both Biltema lists shown under their own headings, a
sun-coloured card above them: "Velg Budsjett eller Vanlig øverst, så vises bare det
dere trenger." Sticky bar shows "Velg modell for å se sum".

#### Bygg

```
┌─────────────────────────────┐
│ Slik henger den (diagram    │ diagram-plan.svg (portrait)
│ ovenfra)  + hjørnehøyder    │ + sky info: A 1,30 / B,D 1,20 / C 1,10
│ Sideriss (diagram-side.svg) │ + danger card: rotter hopper 75 cm
│ ① Mål og merk        ☐ Ferdig│ step cards 1–7
│ …                           │
│ ④ Heng opp → shows rope OR  │ step 4 contains the model's
│   chain detail + diagram    │ detail inline (no separate block)
│ …⑦ Test i vind og regn      │
│ Vind (diagram + 2 bullets + │ amber "ikke testet" card
│ danger «Aldri tau ned…»)    │
└─────────────────────────────┘
```
Step completion is saved (`fm-step-N`). Empty state: none (always content).

#### Kveld

```
┌─────────────────────────────┐
│ 🐦 Tre ting å huske         │ sun card, 3 numbered lines
│ Hver kveld: to minutter     │ 4 big step rows (no checkboxes,
│ 1 Sett bøtte under C        │ it's a routine) + spot
│ 2 Løsne C, løft A           │ illustration
│ 3 Heng C på igjen           │
│ 4 Tøm i tett boks/sekk      │
│ Morgen / hver uke           │ info card
│ Hvis det fortsatt kommer    │ card + danger note on poison
│ rotter                      │ + amber "ikke testet"
└─────────────────────────────┘
```

#### Print (A4)

All three panels printed in order Handle → Bygg → Kveld regardless of active tab;
header becomes plain title; no tabs, no sticky bar, no backgrounds, card borders 1 px
grey; checkboxes print as empty squares; links print as plain text with art. no. (no
URLs); only the chosen model's list (if none chosen: both); diagrams `break-inside:
avoid`, max height 9 cm; "Tre ting å huske" boxed at the end. Target: **≤ 4 pages**.

### 10. Assets to make

| File | Size | How | Owner approval |
|---|---|---|---|
| `redesign/fonts/AtkinsonHyperlegible-Regular.woff2`, `-Bold.woff2`, `OFL.txt` | ~20 kB each | download official release | no |
| `redesign/img/bird-kjottmeis.svg` | 120 × 120 viewBox | hand-made SVG in A style (Claude draws) | **yes** (look) |
| `redesign/img/bird-blameis.svg` | 120 × 120 | as above | yes |
| `redesign/img/bird-gronnfink.svg` | 120 × 120 | as above | yes |
| `redesign/img/header-sky.svg` | 400 × 180 | sky curve + sun, palette | no |
| `redesign/img/hero-veranda.svg` (or `.webp` if generated) | 720 × 540 | SVG by Claude, or generate with prompt H1 | yes |
| `redesign/img/diagram-plan.svg` | 360 × 440 | redraw of plan.png, portrait, 1 m wall zone | **yes** (facts) |
| `redesign/img/diagram-side.svg` | 360 × 300 | redraw of side-lavt.png | yes (facts) |
| `redesign/img/diagram-vind.svg` | 360 × 280 | redraw of vind.png | no |
| `redesign/img/diagram-knute.svg` | 360 × 560 | 4 knot steps stacked 2 × 2, correct bowline | **yes** (knot correctness) |
| `redesign/img/diagram-kjetting.svg` | 360 × 320 | new: S-hook, chain, eyelet, carabiner at C | yes |
| `redesign/img/spot-kveld.svg` | 360 × 240 | emptying tarp into bucket at dusk | no |
| `redesign/img/icons.svg` (sprite) | 24 px | basket, drill, moon-bucket, ↗, ✓, ⚠, ⓘ | no |

Optional generated art (free tools only; prompts are standalone):
- **H1 hero, 1440 × 1080 (4:3):** "Hand-drawn ink line illustration with flat colour fills, a covered wooden veranda in a Norwegian garden on a pale winter morning, pale sky blue background with a soft cream sun, two bird feeders hanging from a roof beam, a great tit, a blue tit and a greenfinch eating, a light sky-blue tarp hanging level underneath catching falling seeds, dark slate ink lines, pine green, warm amber and cream fills, calm and friendly, no text, no people."
- **H2 bird sticker, 1024 × 1024 (1:1):** "Hand-drawn ink line illustration of a single great tit sitting on a small branch, slightly irregular dark slate outline, flat fills in warm yellow, pine green and pale sky blue, plain white background, no text, children's book style but simple."
- **H3 spot, 1200 × 800 (3:2):** "Hand-drawn ink line illustration with flat fills, a person in work gloves emptying a light blue tarp into a bucket under a veranda roof at dusk, warm lamp light, pale winter blue and cream palette with pine green and amber accents, no face detail, no text."
The owner must approve any generated image and confirm the tool's free licence allows
use on a personal website.

### 11. Verification plan

Built in phase 0 and run every phase, results compared with the previous phase:

- `tools/check.py` (Python + Playwright, headless Chromium + WebKit):
  - render `redesign/index.html` at 360, 390, 430 and 1280 px, each tab active;
  - **overflow:** `scrollWidth > viewport` = finding;
  - **tap targets:** every `a, button, input, summary, [role=tab]` < 44 × 44 px = finding;
  - **text size:** any visible text node (including SVG text, scaled) < 16 px = finding;
  - **contrast:** compute computed fg/bg for every text element, < 4.5:1 = finding;
  - **content parity:** every price, art. number and product URL from the live
    `index.html` must appear in `redesign/index.html` = finding if missing;
  - **totals:** JS-computed totals must equal 372,10 and 590,10;
  - **no-JS:** render with JS disabled, all three panels and all content visible;
  - **print:** emulate print, A4 PDF, page count ≤ 4, no image split (bounding boxes
    vs page breaks), saved to `docs/screenshots/phase-N/print.pdf`;
  - **weight:** total transfer < 400 kB; no request to a third-party host;
  - **live page untouched:** `git diff --stat <base> -- index.html img .nojekyll` empty.
- HTML validity: `html5validator` (or `vnu.jar`) on `redesign/index.html`.
- Screenshots per phase to `docs/screenshots/phase-N/` (390 px each tab, 1280 px,
  print page 1) and shown in chat for review.
- Independent review: after each phase a fresh session runs prompt D against the repo.
- Real world (owner): phase-specific list in `docs/open-tests.md`, done on a real
  iPhone — in a shop, on the veranda with gloves, at the door in the evening, on paper.

### 12. Phase plan

| # | Phase | Scope | Done when |
|---|---|---|---|
| 0 | Checks and scaffold | `tools/check.py`, `docs/progress.md`, `docs/open-tests.md`, `docs/CHANGELOG.md`, `docs/backlog.md`; empty `redesign/` page that copies all live content unstyled | check runs green on the copy (parity 100 %), live page diff empty |
| 1 | Foundation | fonts + OFL, tokens in CSS, base type, three surface tiers, buttons, icons sprite, header sky + placeholder bird | tokens only (no literal colours in components), contrast and size checks green |
| 2 | Shell and tabs | task tabs with ARIA + hash + saved tab, global model toggle, no-JS fallback, panel layout | tabs keyboard-operable, no-JS shows all, 390 px screenshots OK |
| 3 | Handle | checklist rows, shared items, link chips, model filtering, sticky total, reset, empty state, Hvorfor details, extras + alternative cards | totals 372,10 / 590,10 exact, all rows ≥ 76 px, owner shop test listed |
| 4 | Bygg | step cards with saved "Ferdig", step 4 model variants inline, Vind section, info/warning cards | all 7 steps + both step-4 variants present, checks green |
| 5 | Diagrams | redraw plan, side, vind, knot (correct bowline), chain as SVG with live text | no text < 16 px at 360 px, owner approves facts (1 m wall, knot) |
| 6 | Birds and art | 3 hand-drawn birds, hero, spot-kveld; optional generated art if owner supplies it | owner approves the birds' look |
| 7 | Kveld | Tre ting å huske, evening routine, morning/weekly, rats section | Kveld reachable in 1 tap, checks green |
| 8 | Print | print stylesheet per section 9 | A4 ≤ 4 pages, no split images, owner prints one copy |
| 9 | Polish and real-device round | performance, reduced motion, safe areas, WebKit pass, copy proof-read, fix findings from open tests | zero findings, owner and parents complete the open tests |
| 10 | Swap (only when owner asks) | move redesign to `index.html`, keep old as `/v1/`, update paths, verify QR URL | live URL shows redesign, old page at `/v1/`, owner confirms on iPhone |

### 13. Master phase prompt (paste unchanged every session; change only line 1)

```
Previous phase result: <<OK / what failed / "not tested yet, continue">>. <<Any decisions, or "none">>

Read README.md and CLAUDE.md (if it exists) in the repo nobody174/fuglemater,
and the whole of docs/reviews/2026-12-fuglemater-redesign.md. That document is
the design bible (Part 3 is binding). Also read docs/progress.md if it exists,
and look at the newest screenshots in docs/screenshots/.

Pick the phase: the lowest numbered phase in the bible's phase table (section
12) that docs/progress.md does not mark as done. If docs/progress.md does not
exist, create it and start with phase 0. Do that phase only. If the previous
phase is marked "waiting for real-world test" and I have not told you the
result in this session, ask me for it first.

Rules:
- Never touch the live index.html, img/ or .nojekyll. All work goes in
  redesign/, tools/ and docs/. The swap (phase 10) happens only when I ask.
- The public URL must stay the same after the swap so the printed QR code works.
- Direction: B "Verandakort" structure + C "Vinterlys" colour and light + A
  hand-drawn birds, exactly as the bible defines. No other mixing.
- All colours, type, spacing, radius, shadows and motion through the bible's
  tokens; no literal values in components. Amber and sun are never text colours.
- Plain HTML, CSS and a little vanilla JS. No framework, no build step, no
  external hosts (fonts self-hosted, no CDN, no trackers).
- Page text in Norwegian only (lang="nb"). All code and comments in English.
- Must keep: all content, prices, item numbers and product links; both models
  (Budsjett 372 kr, Vanlig 590 kr); the checkboxes; all sections (hvorfor,
  velg modell, handleliste, bygging, vind, hver kveld, rotter, tre ting å
  huske); the "sist sjekket" date; the rat-poison note; the "ikke testet" notes.
- Accessibility: tap targets >= 44 x 44 px (rows and tabs >= 56), body >= 18 px,
  nothing under 16 px (SVG labels included), WCAG AA contrast, visible amber
  focus, works without JS, prefers-reduced-motion respected.
- Item names are never links; links are separate chips.
- Performance: total page weight < 400 kB; SVG for art and diagrams; width and
  height on every image.
- Print: A4, <= 4 pages, rules in bible section 9.
- Only SIL OFL fonts (licence committed) and original art; generated art only
  if I supply and approve it. Cost 0 kr. No personal data or local paths.

Before coding: list the files you will touch and your plan in 5 to 10 bullets,
and name anything in the bible that you found to be wrong after reading the code.

Work: update tools/check.py for everything you add. Run
`python3 tools/check.py` and the HTML validator. Compare findings with the
previous phase (stored in docs/progress.md): no new findings allowed.
Everything green before committing.

After coding: add the phase's real-world checks (real iPhone: in the shop, on
the veranda with gloves, in the evening, on paper) to docs/open-tests.md;
update docs/CHANGELOG.md, docs/backlog.md and docs/progress.md (with check
counts), marking the phase "waiting for real-world test". Commit in logical
steps and push to main. Do not swap the live page or tag a release unless I ask.
Confirm the preview is live at https://nobody174.github.io/fuglemater/redesign/
(wait for GitHub Pages). Save screenshots (390 px for each tab, 1280 px, print
page 1) in docs/screenshots/phase-N/. Finish with a short summary and the list
of screenshots or real-world results you need from me.

For the reviewer: end with the phase number, first and last commit hash, check
counts (passed/failed), findings before and after, and anything you could not
check.
```
