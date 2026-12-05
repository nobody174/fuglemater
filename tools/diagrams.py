#!/usr/bin/env python3
"""Source of truth for the redesign's technical diagrams.

Writes each diagram twice:
- inline into redesign/index.html between <!--dg:NAME--> and <!--/dg:NAME--> markers,
  styled by the .dg rules in css/base.css (tokens, page font);
- as a standalone file redesign/img/diagram-NAME.svg (hex colours, system font),
  used for the "Åpne stort" full-screen link and for print fallback.

Labels are real <text> so they stay sharp and readable. Every viewBox is 360 units wide;
the label size (18) renders at >= 16 px down to a 320 px wide figure.

Usage: python3 tools/diagrams.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HTML = ROOT / "redesign" / "index.html"
IMG = ROOT / "redesign" / "img"

# Standalone fallback colours (mirror of css/tokens.css).
STANDALONE_CSS = """
.dg-bg{fill:#FFFFFF}.wall{fill:#DDE2DF;stroke:#5E6B73;stroke-width:1.5}
.tarp{fill:#DCE6EC;stroke:#3E6A8A;stroke-width:3}.zone{fill:#A8322A14;stroke:#A8322A;stroke-width:2;stroke-dasharray:6 5}
.line{stroke:#1E2A33;stroke-width:2;fill:none}.rope{stroke:#2F5D50;stroke-width:3;fill:none;stroke-linecap:round}
.rope2{stroke:#1E2A33;stroke-width:6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.end{stroke:#E9A23B;stroke-width:6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.dash{stroke:#2F5D50;stroke-width:3;stroke-dasharray:7 6;fill:none}.danger-line{stroke:#A8322A;stroke-width:3;stroke-dasharray:6 5;fill:none}
.dim{stroke:#5E6B73;stroke-width:2;fill:none}.corner{fill:#F7E3B8;stroke:#1E2A33;stroke-width:2.5}
.corner-c{fill:#F7E3B8;stroke:#A8322A;stroke-width:3.5}.feeder{fill:#F7E3B8;stroke:#2F5D50;stroke-width:2.5}
.seed{fill:#8A5A2B}.weight{fill:#E9A23B;stroke:#1E2A33;stroke-width:2}.pipe{fill:#FFFFFF;stroke:#2F5D50;stroke-width:3}
.bucket{fill:none;stroke:#2F5D50;stroke-width:2.5;stroke-dasharray:5 4}.ground{stroke:#1E2A33;stroke-width:4}
.arrow{fill:#1E2A33}.glass{fill:#DCE6EC;stroke:#3E6A8A;stroke-width:2}.opening{fill:#F7E3B8;stroke:#1E2A33;stroke-width:2}.post{fill:#5E6B73}.open-edge{stroke:#5E6B73;stroke-width:2;stroke-dasharray:2 6;fill:none}.metal{fill:none;stroke:#5E6B73;stroke-width:3.5;stroke-linecap:round}
text{font-family:-apple-system,system-ui,"Segoe UI",sans-serif;font-size:18px;fill:#1E2A33}
.t-b{font-weight:700}.t-m{fill:#5E6B73}.t-d{fill:#A8322A;font-weight:700}.t-c{font-weight:700;text-anchor:middle;dominant-baseline:central}
.t-mid{text-anchor:middle}.t-end{text-anchor:end}
"""


def svg(name, h, title, body):
    return (f'<svg class="dg" viewBox="0 0 360 {h}" role="img" aria-labelledby="dg-{name}-t">'
            f'<title id="dg-{name}-t">{title}</title>{body}</svg>')


def corner(x, y, letter, quick=False):
    cls = "corner-c" if quick else "corner"
    return f'<circle class="{cls}" cx="{x}" cy="{y}" r="15"/><text class="t-c" x="{x}" y="{y}">{letter}</text>'


def plan():
    # Seen from above, north up. House wall on the west (left), second wall on the north (top),
    # the post in the open south-east corner. 1 m risk zone along the house wall.
    b = '<rect class="dg-bg" width="360" height="450"/>'
    # North wall: terrace door far west, large window over most of the rest.
    b += '<rect class="wall" x="0" y="0" width="360" height="30"/>'
    b += '<rect class="opening" x="34" y="6" width="62" height="18"/><text class="t-mid" x="65" y="21">dør</text>'
    b += '<rect class="glass" x="104" y="6" width="248" height="18"/><text class="t-mid" x="228" y="21">vindu</text>'
    # West (house) wall: one short, tall window at the far south.
    b += '<rect class="wall" x="0" y="0" width="30" height="400"/>'
    b += '<rect class="glass" x="6" y="322" width="18" height="70"/>'
    b += '<text class="t-mid" transform="translate(21 160) rotate(-90)">VEGG (HUS)</text>'
    b += '<text class="t-mid" transform="translate(21 357) rotate(-90)">vindu</text>'
    b += '<rect class="zone" x="30" y="30" width="62" height="370"/>'
    b += '<text class="t-d t-mid" x="61" y="58">1 m</text>'
    # Tarp 3 x 2 m: 3 m runs north-south here so the drawing fits a phone.
    b += '<rect class="tarp" x="112" y="92" width="172" height="250"/>'
    b += '<text class="t-b t-mid" x="198" y="210">Presenning</text><text class="t-b t-mid" x="198" y="232">3 × 2 m</text>'
    for cx, cy in [(160, 140), (240, 140), (160, 290), (240, 290)]:
        b += f'<circle class="feeder" cx="{cx}" cy="{cy}" r="14"/><text class="t-c" x="{cx}" y="{cy}">M</text>'
    b += corner(112, 92, "A") + corner(284, 92, "B") + corner(112, 342, "D") + corner(284, 342, "C", quick=True)
    b += '<text x="132" y="72">A 1,30 m</text><text class="t-end" x="300" y="72">B 1,20 m</text>'
    b += '<text x="98" y="376">D 1,20</text><text class="t-b t-end" x="300" y="376">C 1,10</text>'
    b += '<rect class="bucket" x="296" y="270" width="58" height="36" rx="6"/><text class="t-mid" x="325" y="294">bøtte</text>'
    # Post in the fourth corner (south-east), where the two open sides meet.
    b += '<rect class="post" x="326" y="404" width="26" height="26" rx="4"/>'
    b += '<text class="t-m t-end" x="318" y="424">stolpe</text>'
    b += '<path class="open-edge" d="M30 417H318M339 30V396"/>'
    b += '<text class="t-m t-mid" x="170" y="444">ÅPEN SIDE</text>'
    return svg("plan", 450, "Presenningen sett ovenfra: husvegg mot vest med vindu i sør, vegg mot nord med terrassedør og stort vindu, stolpe i sørøst-hjørnet, 1 meter fra husveggen", b)


def side():
    # Side view: A high by the wall, C low towards the post, feeders above.
    b = '<rect class="dg-bg" width="360" height="460"/>'
    b += '<rect class="wall" x="0" y="0" width="360" height="22"/><text class="t-m t-mid" x="180" y="17">takbjelke</text>'
    b += '<rect class="wall" x="0" y="22" width="22" height="398"/><rect class="wall" x="338" y="22" width="22" height="398"/>'
    b += '<line class="ground" x1="0" y1="420" x2="360" y2="420"/><text class="t-m" x="30" y="446">bakke</text><text class="t-m t-end" x="356" y="446">stolpe</text>'
    b += '<path class="rope" d="M70 22V186M290 22V214"/>'
    b += '<path class="tarp" d="M70 186 Q180 226 290 214 L290 214 Q180 216 70 186Z"/>'
    b += corner(70, 186, "A") + corner(290, 214, "C", quick=True)
    for x in (140, 220):
        b += f'<path class="line" d="M{x} 22V62"/><rect class="feeder" x="{x-22}" y="62" width="44" height="40" rx="8"/>'
        b += f'<circle class="seed" cx="{x-6}" cy="124" r="3"/><circle class="seed" cx="{x+8}" cy="146" r="3"/><circle class="seed" cx="{x-2}" cy="168" r="3"/>'
    b += '<text class="t-mid" x="180" y="50">matere</text>'
    b += '<text class="t-b t-mid" x="180" y="252">Presenning 3 × 2 m</text>'
    b += '<text class="t-m" x="34" y="288">teppet ≥ 30 cm</text><text class="t-m" x="34" y="310">utenfor materne</text>'
    b += '<path class="dim" d="M306 230V420M300 230h12M300 420h12"/>'
    b += '<text class="t-b t-end" x="296" y="320">minst ca.</text><text class="t-b t-end" x="296" y="342">100 cm</text>'
    b += '<path class="danger-line" d="M60 420V346"/><text class="t-d" x="70" y="372">rotter hopper</text><text class="t-d" x="70" y="394">ca. 75 cm</text>'
    return svg("side", 460, "Sett fra siden: presenningen henger fra takbjelken, minst 100 cm over bakken, høyere ved A enn ved C", b)


def wind():
    b = '<rect class="dg-bg" width="360" height="420"/>'
    b += '<rect class="wall" x="0" y="0" width="360" height="22"/><text class="t-m t-mid" x="180" y="17">takbjelke</text>'
    b += '<path class="rope" d="M50 22V170M310 22V170"/>'
    b += '<path class="dash" d="M180 22V176"/><text x="190" y="70">tau fra midten</text><text x="190" y="92">(stopper buling)</text>'
    b += '<path class="tarp" d="M50 170 Q180 214 310 170 Z"/>'
    b += '<circle class="pipe" cx="50" cy="170" r="14"/><circle class="pipe" cx="310" cy="170" r="14"/>'
    b += '<text x="68" y="226">rør i kanten</text>'
    b += '<path class="rope" d="M50 184V262M310 184V262"/>'
    b += '<rect class="weight" x="30" y="262" width="40" height="36" rx="6"/><rect class="weight" x="290" y="262" width="40" height="36" rx="6"/>'
    b += '<text class="t-b t-mid" x="180" y="286">motvekt</text>'
    b += '<path class="danger-line" d="M50 300V384"/><text class="t-d" x="62" y="350">ikke i kontakt</text><text class="t-d" x="62" y="372">med bakken</text>'
    b += '<line class="ground" x1="0" y1="386" x2="360" y2="386"/><text class="t-m" x="8" y="412">bakke</text>'
    return svg("vind", 420, "Tiltak mot vind: rør i kantene, tau fra midten opp og motvekt som henger fritt over bakken", b)


def knot():
    # Bowline (pålestikk), four schematic steps. Dark = standing part, amber = working end.
    def panel(ox, oy, n, label1, label2, body):
        return (f'<g transform="translate({ox} {oy})"><rect class="dg-bg" width="172" height="232" rx="10" style="stroke:#DDE2DF;stroke-width:2"/>'
                f'<circle class="corner" cx="22" cy="22" r="14"/><text class="t-c" x="22" y="22">{n}</text>'
                f'{body}<text class="t-mid" x="86" y="196">{label1}</text>'
                f'<text class="t-mid" x="86" y="216">{label2}</text></g>')
    standing = '<path class="rope2" d="M86 40V78"/>'
    loop = '<path class="rope2" d="M86 78 C60 78 58 118 86 118 C110 118 112 86 94 80"/>'
    p1 = panel(4, 4, "1", "Lag en liten løkke,", "enden ligger oppå",
               standing + loop + '<path class="end" d="M94 80 L120 100 L120 170"/>')
    p2 = panel(184, 4, "2", "Enden opp gjennom", "løkka nedenfra",
               standing + loop + '<path class="end" d="M86 170 C86 150 86 130 86 112 L88 96 C90 86 96 76 108 70"/>')
    p3 = panel(4, 242, "3", "Rundt bak", "hovedtauet",
               standing + loop + '<path class="end" d="M86 170 V100 C88 76 104 62 112 60 C124 58 124 48 110 46 C96 44 80 50 74 58"/>')
    p4 = panel(184, 242, "4", "Ned gjennom løkka", "igjen, og stram",
               standing + loop + '<path class="end" d="M86 170 V100 C88 76 104 62 112 60 C124 58 122 46 108 46 C90 46 74 58 78 72 L78 120 L78 150"/>'
               '<path class="arrow" d="M71 146h14l-7 12z"/>')
    return svg("knute", 480, "Pålestikk i fire steg: løkke, enden opp gjennom, rundt bak hovedtauet, ned gjennom løkka igjen", p1 + p2 + p3 + p4)


def chain():
    b = '<rect class="dg-bg" width="360" height="430"/>'
    b += '<rect class="wall" x="0" y="0" width="360" height="22"/><text class="t-m t-mid" x="180" y="17">takbjelke</text>'
    # Left column: corners A, B, D. Right column: corner C with carabiner.
    def column(x, quick):
        s = f'<circle class="metal" cx="{x}" cy="40" r="10"/><path class="metal" d="M{x} 22V30"/>'
        s += f'<path class="metal" d="M{x} 50 c12 0 12 16 0 16 c-12 0 -12 16 0 16"/>'
        for i in range(9):
            y = 86 + i * 22
            s += f'<rect class="metal" x="{x-6 if i % 2 else x-9}" y="{y}" width="{12 if i % 2 else 18}" height="22" rx="7"/>'
        y = 86 + 9 * 22
        if quick:
            s += f'<path class="metal" d="M{x} {y} v6 c14 0 14 34 0 34 c-14 0 -14 -34 0 -34" style="stroke:#A8322A"/>'
        else:
            s += f'<path class="metal" d="M{x} {y} c12 0 12 16 0 16 c-12 0 -12 16 0 16"/>'
        s += f'<circle class="pipe" cx="{x}" cy="{y + 44}" r="9"/>'
        s += f'<path class="tarp" d="M{x - 50} {y + 44} H{x + 50} V{y + 64} H{x - 50} Z"/>'
        return s
    b += column(90, False) + column(270, True)
    b += '<text x="108" y="45">øyeskrue</text>'
    b += '<text x="108" y="74">S-krok</text>'
    b += '<text x="112" y="180">kjetting</text>'
    b += '<text x="108" y="306">S-krok</text>'
    b += '<text class="t-d" x="182" y="304">karabin</text>'
    b += '<text class="t-m t-mid" x="180" y="382">malje i presenningen</text>'
    b += '<text class="t-b t-mid" x="90" y="416">A, B og D</text><text class="t-b t-mid" x="270" y="416">C (tømmes)</text>'
    return svg("kjetting", 432, "Kjetting: øyeskrue, S-krok, kjetting, S-krok i maljen. I hjørne C en karabinkrok som løsnes hver kveld", b)


DIAGRAMS = {"plan": plan, "side": side, "vind": wind, "knute": knot, "kjetting": chain}


def main():
    html = HTML.read_text()
    for name, fn in DIAGRAMS.items():
        inline = fn()
        standalone = inline.replace('<svg class="dg"', '<svg xmlns="http://www.w3.org/2000/svg" class="dg"', 1)
        standalone = standalone.replace("</title>", f"</title><style>{STANDALONE_CSS}</style>", 1)
        (IMG / f"diagram-{name}.svg").write_text(standalone)
        pattern = re.compile(rf"<!--dg:{name}-->.*?<!--/dg:{name}-->", re.S)
        if pattern.search(html):
            html = pattern.sub(lambda m: f"<!--dg:{name}-->{inline}<!--/dg:{name}-->", html)
    HTML.write_text(html)
    print("wrote", ", ".join(DIAGRAMS))


if __name__ == "__main__":
    main()
