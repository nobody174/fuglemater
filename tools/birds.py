#!/usr/bin/env python3
"""Hand-drawn style birds and illustrations for the redesign (direction A style, C palette).

Ink lines in the text colour with a light turbulence filter for a hand-drawn wobble,
flat fills from the palette plus natural plumage colours. Writes redesign/img/*.svg.

Usage: python3 tools/birds.py
"""
import pathlib

IMG = pathlib.Path(__file__).resolve().parent.parent / "redesign" / "img"
INK = "#1E2A33"

WOBBLE = ('<defs><filter id="w" x="-5%" y="-5%" width="110%" height="110%">'
          '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/>'
          '<feDisplacementMap in="SourceGraphic" scale="2.6"/></filter></defs>')


def bird(cap, cheek, back, wing, belly, stripe=None, eye_stripe=False, beak="#1E2A33", flash=None, big_beak=False):
    """One perched songbird facing right, 140 x 120 units."""
    s = '<g filter="url(#w)" stroke="%s" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' % INK
    # Branch.
    s += '<path d="M6 108 C40 100 90 104 136 98" fill="none" stroke-width="4"/>'
    s += '<path d="M104 101 l14 -12" fill="none"/>'
    # Tail.
    s += f'<path d="M30 72 L4 62 L10 74 L6 84 L34 82 Z" fill="{wing}"/>'
    # Body.
    s += f'<path d="M30 74 C30 50 56 38 82 42 C104 46 112 66 104 82 C96 98 64 102 46 96 C36 92 30 84 30 74 Z" fill="{belly}"/>'
    # Back and wing.
    s += f'<path d="M34 66 C40 48 62 40 84 44 C76 52 66 56 54 58 C46 60 40 64 34 66 Z" fill="{back}"/>'
    s += f'<path d="M40 70 C50 58 70 56 84 60 C80 72 66 82 48 84 C42 82 38 76 40 70 Z" fill="{wing}"/>'
    s += '<path d="M48 70 C58 66 68 66 76 68 M50 76 C58 74 66 74 72 76" fill="none" stroke-width="2"/>'
    if flash:
        s += f'<path d="M52 66 C60 62 70 62 78 64 L74 70 C66 68 58 68 52 70 Z" fill="{flash}" stroke-width="2"/>'
    if stripe:
        s += f'<path d="M92 58 C94 70 90 84 82 96" fill="none" stroke="{stripe}" stroke-width="7"/>'
    # Head.
    s += f'<circle cx="96" cy="40" r="20" fill="{cap}"/>'
    if cheek:
        s += f'<path d="M86 42 C90 50 104 52 110 44 C108 54 96 58 88 52 Z" fill="{cheek}" stroke-width="2"/>'
        s += f'<ellipse cx="98" cy="45" rx="10" ry="7" fill="{cheek}" stroke="none"/>'
    if eye_stripe:
        s += f'<path d="M84 36 L114 40" fill="none" stroke="{INK}" stroke-width="4"/>'
    s += f'<circle cx="104" cy="35" r="3.4" fill="{INK}" stroke="none"/><circle cx="105" cy="34" r="1.1" fill="#FFFFFF" stroke="none"/>'
    if big_beak:
        s += f'<path d="M113 34 L128 40 L113 46 Z" fill="{beak}"/>'
    else:
        s += f'<path d="M114 36 L126 40 L114 43 Z" fill="{beak}"/>'
    # Legs.
    s += '<path d="M64 96 L60 106 M76 96 L76 104" fill="none" stroke-width="2.5"/>'
    s += '</g>'
    return s


def wrap(body, w, h, label):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{label}">'
            f'{WOBBLE}<clipPath id="c"><rect width="{w}" height="{h}"/></clipPath><g clip-path="url(#c)">{body}</g></svg>')


BIRDS = {
    # Great tit: black head, white cheek, yellow belly with black stripe, olive back.
    "bird-kjottmeis": ("Kjøttmeis", bird("#1E2A33", "#FFFFFF", "#7A8F4A", "#6F8CA3", "#F2CF4A", stripe="#1E2A33")),
    # Blue tit: blue cap, white face, black eye stripe, yellow belly, blue wings.
    "bird-blameis": ("Blåmeis", bird("#4E86C2", "#FFFFFF", "#8FA65A", "#4E86C2", "#F4D65C", eye_stripe=True)),
    # Greenfinch: olive green all over, yellow wing flash, pale pink stout beak.
    "bird-gronnfink": ("Grønnfink", bird("#7F9A4C", None, "#6E8A44", "#6E8A44", "#A9BF6A", beak="#E8C7B4", flash="#F2CF4A", big_beak=True)),
}


def veranda():
    """Hero for "Hvorfor": roof beam, two feeders, birds, sky-blue tarp catching seeds."""
    s = '<rect width="720" height="480" fill="#DCE6EC"/>'
    s += '<circle cx="640" cy="70" r="90" fill="#F7E3B8"/>'
    s += '<g filter="url(#w)" stroke="%s" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' % INK
    s += '<rect x="-20" y="380" width="760" height="120" fill="#F4F1EA"/>'
    s += '<path d="M-20 380 H740" fill="none" stroke-width="4"/>'
    s += '<rect x="-20" y="20" width="760" height="34" fill="#C8B48E"/>'
    s += '<rect x="640" y="54" width="30" height="330" fill="#C8B48E"/>'
    # Feeders.
    s += '<path d="M220 54 V120 M430 54 V110" fill="none"/>'
    s += '<path d="M190 120 h60 l-8 70 h-44 Z" fill="#F4F1EA"/><path d="M186 120 h68 l-34 -20 Z" fill="#2F5D50"/>'
    s += '<rect x="404" y="110" width="52" height="96" rx="10" fill="#FFFFFF"/>'
    s += '<path d="M404 134 h52 M404 158 h52 M404 182 h52 M418 110 v96 M442 110 v96" fill="none" stroke-width="2"/>'
    # Tarp with its four ropes (seen at an angle).
    s += '<path d="M120 54 V258 M560 54 V292" fill="none" stroke="#2F5D50" stroke-width="4"/>'
    s += '<path d="M120 258 C260 300 420 320 560 292 L600 318 C440 352 240 336 90 286 Z" fill="#B9D2E3" stroke="#3E6A8A" stroke-width="4"/>'
    for x, y in [(212, 222), (230, 250), (420, 236), (440, 270), (300, 300), (380, 310), (470, 312)]:
        s += f'<circle cx="{x}" cy="{y}" r="4" fill="#8A5A2B" stroke="none"/>'
    s += '</g>'
    # Birds on the feeders, reusing the bird drawings scaled down.
    s += '<g transform="translate(140 132) scale(.62)">' + BIRDS["bird-kjottmeis"][1] + '</g>'
    s += '<g transform="translate(446 134) scale(.6)">' + BIRDS["bird-blameis"][1] + '</g>'
    s += '<g transform="translate(250 54) scale(.5)">' + BIRDS["bird-gronnfink"][1].replace('<path d="M6 108 C40 100 90 104 136 98" fill="none" stroke-width="4"/>', '') + '</g>'
    return wrap(s, 720, 480, "En veranda med to fuglematere og fugler. Under materne henger en lyseblå presenning som fanger frøene.")


def kveld():
    """Spot for the evening routine: tarp corner lowered into a bucket at dusk."""
    s = '<rect width="720" height="420" fill="#3E5566"/>'
    s += '<circle cx="110" cy="80" r="44" fill="#F7E3B8"/>'
    s += '<g filter="url(#w)" stroke="%s" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' % INK
    s += '<rect x="-20" y="340" width="760" height="100" fill="#F4F1EA"/>'
    s += '<rect x="-20" y="16" width="760" height="30" fill="#C8B48E"/>'
    s += '<path d="M200 46 V170" fill="none" stroke="#2F5D50" stroke-width="4"/>'
    # Tarp tilted down to corner C over the bucket.
    s += '<path d="M200 170 C320 196 440 220 520 268 L470 286 C400 250 300 220 170 196 Z" fill="#DCE6EC" stroke="#3E6A8A" stroke-width="4"/>'
    for i, (x, y) in enumerate([(500, 292), (506, 306), (494, 318), (502, 330)]):
        s += f'<circle cx="{x}" cy="{y}" r="4" fill="#8A5A2B" stroke="none"/>'
    # Bucket with lid off.
    s += '<path d="M450 300 h104 l-10 70 h-84 Z" fill="#2F5D50"/><path d="M450 300 c0 -10 104 -10 104 0" fill="none"/>'
    s += '<ellipse cx="600" cy="362" rx="40" ry="10" fill="#2F5D50"/>'
    # Gloved hand holding corner C.
    s += '<path d="M520 268 C548 252 576 250 600 262 C612 270 604 284 590 282 C574 280 556 282 540 290 Z" fill="#E9A23B"/>'
    s += '<path d="M600 262 C640 240 690 236 740 244 L740 300 C690 292 640 290 604 284" fill="#2F5D50"/>'
    s += '</g>'
    return wrap(s, 720, 420, "Kveld: ett hjørne av presenningen senkes og frøene renner ned i en bøtte.")


def main():
    for name, (label, body) in BIRDS.items():
        (IMG / f"{name}.svg").write_text(wrap(body, 140, 120, label))
    (IMG / "hero-veranda.svg").write_text(veranda())
    (IMG / "spot-kveld.svg").write_text(kveld())
    print("wrote", ", ".join(list(BIRDS) + ["hero-veranda", "spot-kveld"]))


if __name__ == "__main__":
    main()
