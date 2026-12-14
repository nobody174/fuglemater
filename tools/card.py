#!/usr/bin/env python3
"""Christmas card with the QR code. Writes docs/julekort/ (PNG and a 4-up A4 PDF).

Usage: python3 tools/card.py   (needs Python with playwright and an installed Google Chrome)
"""
import base64
import math
import pathlib
import random

from playwright.sync_api import sync_playwright

REPO = pathlib.Path(__file__).resolve().parent.parent
OUT = REPO / "docs" / "julekort"
OUT.mkdir(exist_ok=True)


def uri(path, mime):
    return "data:%s;base64,%s" % (mime, base64.b64encode((REPO / path).read_bytes()).decode())


FONTS = "".join(
    '@font-face{font-family:Atkinson;font-weight:%d;src:url(%s)}'
    % (w, uri("fonts/AtkinsonHyperlegible-%s.woff2" % n, "font/woff2"))
    for w, n in ((400, "Regular"), (700, "Bold")))

GREEN, PINE, RED, INK, CREAM, GOLD = "#2F5D50", "#3F7A66", "#A8322A", "#1E2A33", "#FBF7EC", "#E9A23B"
random.seed(12)


def branch(x, y, angle, length):
    """A spruce twig with needles, starting at (x, y)."""
    s = '<g transform="translate(%s %s) rotate(%s)" stroke-linecap="round" fill="none">' % (x, y, angle)
    s += '<path d="M0 0 Q%s -2 %s 1" stroke="#6B4A32" stroke-width="0.8"/>' % (length / 2, length)
    d = 1.0
    while d < length:
        n = 6.5 * (1 - d / length) + 2
        for side in (-1, 1):
            s += '<path d="M%.1f 0 l%.1f %.1f" stroke="%s" stroke-width="0.7"/>' % (
                d, n * 0.7, side * n * random.uniform(0.6, 0.85), random.choice((GREEN, PINE)))
        d += 1.3
    return s + "</g>"


def berries(x, y):
    return "".join(
        '<circle cx="%s" cy="%s" r="1.9" fill="%s"/><circle cx="%s" cy="%s" r="0.5" fill="#fff" opacity=".8"/>'
        % (x + dx, y + dy, RED, x + dx - 0.6, y + dy - 0.6) for dx, dy in ((0, 0), (3.4, 0.8), (1.4, 3.1)))


def star(x, y, r, colour=GOLD):
    pts = " ".join("%.2f,%.2f" % (x + (r if i % 2 == 0 else r * .45) * math.sin(i * math.pi / 5),
                                  y - (r if i % 2 == 0 else r * .45) * math.cos(i * math.pi / 5)) for i in range(10))
    return '<polygon points="%s" fill="%s"/>' % (pts, colour)


def text(x, y, size, value, colour=INK, weight=700, extra=""):
    return ('<text x="%s" y="%s" font-size="%s" font-weight="%d" fill="%s" text-anchor="middle" '
            'font-family="Atkinson" %s>%s</text>' % (x, y, size, weight, colour, extra, value))


def card():
    s = '<rect width="95" height="135" fill="%s"/>' % CREAM
    s += '<rect x="3" y="3" width="89" height="129" rx="4" fill="none" stroke="%s" stroke-width="1.2"/>' % RED
    s += '<rect x="4.8" y="4.8" width="85.4" height="125.4" rx="3" fill="none" stroke="%s" stroke-width=".35"/>' % GOLD
    for _ in range(70):  # snow
        s += '<circle cx="%.1f" cy="%.1f" r="%.2f" fill="#BFD0DA"/>' % (
            random.uniform(7, 88), random.uniform(7, 128), random.uniform(.25, .7))
    s += branch(5, 7, 14, 27) + branch(6, 6, 52, 20) + branch(90, 7, 166, 27) + branch(89, 6, 128, 20)
    s += berries(7.5, 8) + berries(83.5, 8)
    s += star(47.5, 10.5, 3.6)
    s += text(47.5, 27, 13.5, "God jul!", RED)
    s += text(47.5, 34, 4.3, "En liten hilsen til dere og fuglene", GREEN, 400)
    # QR code on a white tile, with its own quiet margin.
    s += '<rect x="23" y="39" width="49" height="49" rx="3" fill="#fff" stroke="%s" stroke-width=".8"/>' % GREEN
    s += ('<svg x="25" y="41" width="45" height="45" viewBox="80 80 580 580">'
          '<image href="%s" width="740" height="890"/></svg>') % uri("docs/qr/fuglemater-qr.png", "image/png")
    s += star(16, 60, 2.6) + star(80, 52, 2) + star(78, 74, 3) + star(14, 80, 1.7)
    s += text(47.5, 97, 7.5, "Skann meg!", RED)
    s += text(47.5, 102.5, 3.6, "Åpne kameraet og pek på ruten", INK, 400)
    s += '<image href="%s" x="6" y="100" width="24" height="21"/>' % uri("img/bird-kjottmeis.svg", "image/svg+xml")
    s += ('<g transform="translate(89 100) scale(-1 1)"><image href="%s" width="24" height="21"/></g>'
          % uri("img/bird-blameis.svg", "image/svg+xml"))
    s += text(47.5, 112, 3.6, "Fuglemating", GREEN) + text(47.5, 116.5, 3.6, "uten rotter", GREEN)
    s += text(27, 126, 3.6, "Til: ______________", INK, 400) + text(68, 126, 3.6, "Fra: ______________", INK, 400)
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 95 135" width="95mm" height="135mm">%s</svg>' % s


one = card()
CSS = "<meta charset='utf-8'><style>%s*{margin:0;padding:0}svg{display:block}body{-webkit-print-color-adjust:exact}" % FONTS
single = CSS + "</style>" + one
# Four cards on one sheet, with a dashed line to cut along.
sheet = (CSS + ".s{display:grid;grid-template-columns:95mm 95mm;width:190mm;margin:13mm auto 0}"
         ".c{outline:.2mm dashed #999}</style><div class='s'>%s</div>" % ("<div class='c'>%s</div>" % one * 4))

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    page = browser.new_page(viewport={"width": 359, "height": 510}, device_scale_factor=3)
    page.set_content(single)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    page.screenshot(path=str(OUT / "julekort.png"))
    page.set_content(sheet)
    page.wait_for_timeout(500)
    page.pdf(path=str(OUT / "julekort-4-pa-ett-ark.pdf"), format="A4", print_background=True)
    browser.close()
