# Fuglemater redesign — review and directions

Date: 2026-12-05 · Repo: `nobody174/fuglemater` · Reviewed commit: `b27de8a`
Status: **Part 1 and 2 done. Waiting for owner's choice of direction before Part 3.**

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
