#!/usr/bin/env python3
"""Automated checks for the Fuglemater redesign (see docs/reviews/2026-12-fuglemater-redesign.md, section 11).

Usage:
    python3 tools/check.py [--phase N] [--base <git-ref>]

Writes a JSON report to docs/screenshots/phase-N/check.json and screenshots/print PDF
next to it. Exit code 1 if any GATING check has findings.

Gating checks (must always be zero): parity, live_untouched, overflow, external_hosts,
totals (once the page exposes totals), nojs_content.
Reported checks (compared with the previous phase, may not grow): tap_targets,
text_size, contrast, print_pages, weight, html_validity.
"""
import argparse
import json
import pathlib
import re
import subprocess
import tempfile
import shutil
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIVE = ROOT / "v1" / "index.html"  # old page, archived at /v1/ in phase 10
REDESIGN = ROOT / "index.html"  # the live page is the single source since the swap (phase 10)
PAGE_DIRS = ["css", "js", "fonts", "img"]  # audio loads only on tap, so it is not counted
WIDTHS = [360, 390, 430, 1280]
TABS = ["handle", "bygg", "kveld"]
EXPECTED_TOTALS = {"budsjett": "372,10", "vanlig": "590,10"}
PRINT_MAX_PAGES = 4
WEIGHT_MAX_BYTES = 400_000
LIVE_PATHS = ["v1", ".nojekyll"]  # the archived old page must stay untouched

# Browser-side helpers. Kept as one string so every page evaluation shares them.
JS_HELPERS = r"""
window.__fm = {
  visible(el) {
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    return s.visibility !== 'hidden' && s.display !== 'none' && r.width > 0 && r.height > 0;
  },
  lum(rgb) {
    const c = rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  },
  parse(c) {
    const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(',').map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 };
  },
  bg(el) {
    for (let e = el; e; e = e.parentElement) {
      const c = this.parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0.5) return c.rgb;
    }
    return [255, 255, 255];
  },
  label(el) {
    return (el.tagName + ':' + (el.getAttribute('aria-label') || el.textContent || el.type || '').trim().replace(/\s+/g, ' ')).slice(0, 50);
  }
};
"""

JS_TAP = r"""() => {
  const out = [];
  document.querySelectorAll('a[href], button, input, select, summary, [role=tab]').forEach(el => {
    if (!__fm.visible(el)) return;
    let r = el.getBoundingClientRect();
    // A checkbox inside a <label> uses the label as its tap area.
    if (el.matches('input') && el.closest('label')) r = el.closest('label').getBoundingClientRect();
    if (r.width < 44 || r.height < 44) out.push(__fm.label(el) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  });
  return out;
}"""

JS_TEXT = r"""() => {
  const out = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, el = n.parentElement;
    if (!n.textContent.trim() || !el || !__fm.visible(el)) continue;
    let px = parseFloat(getComputedStyle(el).fontSize);
    const svg = el.closest('svg');
    if (svg) { const m = svg.getScreenCTM(); if (m) px *= Math.abs(m.a); }
    if (px < 15.95) out.add(__fm.label(el) + ' ' + px.toFixed(1) + 'px');
  }
  return [...out];
}"""

JS_CONTRAST = r"""() => {
  const out = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, el = n.parentElement;
    if (!n.textContent.trim() || !el || !__fm.visible(el) || el.closest('svg')) continue;
    const s = getComputedStyle(el), fg = __fm.parse(s.color);
    if (!fg) continue;
    const a = __fm.lum(fg.rgb), b = __fm.lum(__fm.bg(el));
    let ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    ratio *= parseFloat(s.opacity) < 1 ? 1 : 1;  // opacity handled by checked-row rule in bible
    if (ratio < 4.5) out.add(__fm.label(el) + ' ' + ratio.toFixed(2));
  }
  return [...out];
}"""


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args], capture_output=True, text=True).stdout


def facts(html):
    """Content that must survive the redesign: prices, article numbers, external links."""
    text = re.sub(r"<[^>]+>", " ", html)
    prices = set(re.findall(r"\b\d{1,4},\d{2}\b", text))
    arts = set(re.findall(r"art\.\s*([\d-]{5,})", text))
    links = set(re.findall(r'href="(https?://[^"]+)"', html))
    return prices, arts, links


def check_parity(errors):
    live, new = LIVE.read_text(), REDESIGN.read_text()
    for name, a, b in zip(["price", "article", "link"], facts(live), facts(new)):
        for item in sorted(a - b):
            errors.append(f"missing {name}: {item}")


def check_live_untouched(base, errors):
    if not base:
        return
    diff = git("diff", "--stat", base, "--", *LIVE_PATHS).strip()
    if diff:
        errors.append("live files changed since " + base + ": " + diff.replace("\n", " | "))


def check_html(errors):
    tmp = pathlib.Path(tempfile.mkdtemp())  # validate only the live page, not /v1/ or /redesign/
    shutil.copy(REDESIGN, tmp / "index.html")
    r = subprocess.run(["html5validator", "--root", str(tmp), "--match", "index.html"],
                       capture_output=True, text=True)
    if r.returncode != 0:
        errors.extend([l for l in (r.stdout + r.stderr).splitlines()
                       if l.strip() and not l.startswith("Picked up JAVA_TOOL_OPTIONS")][:30])


def run_browser(out_dir, report):
    url = REDESIGN.as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        # Layout checks per width, with each tab active if the page has tabs.
        for width in WIDTHS:
            ctx = browser.new_context(viewport={"width": width, "height": 844})
            ctx.add_init_script(JS_HELPERS)
            page = ctx.new_page()
            requests = []
            page.on("request", lambda r: requests.append(r.url))
            page.goto(url)
            page.wait_for_load_state("networkidle")
            has_tabs = page.locator("[role=tab]").count() > 0
            for tab in (TABS if has_tabs else ["all"]):
                if has_tabs:
                    page.goto(url + "#" + tab)
                    page.wait_for_timeout(250)
                key = f"{width}/{tab}"
                sw = page.evaluate("document.documentElement.scrollWidth")
                if sw > width:
                    report["overflow"].append(f"{key}: scrollWidth {sw}")
                report["tap_targets"] += [f"{key}: {x}" for x in page.evaluate(JS_TAP)]
                report["text_size"] += [f"{key}: {x}" for x in page.evaluate(JS_TEXT)]
                report["contrast"] += [f"{key}: {x}" for x in page.evaluate(JS_CONTRAST)]
                if width in (390, 1280):
                    page.screenshot(path=str(out_dir / f"{width}-{tab}.png"), full_page=True)
            for r in requests:
                if not r.startswith("file://") and not r.startswith("data:"):
                    report["external_hosts"].append(r)
            if width == 390:
                size = REDESIGN.stat().st_size + sum(
                    f.stat().st_size for d in PAGE_DIRS for f in (ROOT / d).rglob("*")
                    if f.is_file() and f.suffix in {".css", ".js", ".svg", ".webp", ".png", ".jpg", ".woff2"})
                # Phase 0 still borrows ../img; count those files too while referenced.
                html = REDESIGN.read_text()
                for ref in set(re.findall(r'src="\.\./([^"]+)"', html)):
                    f = ROOT / ref
                    if f.exists():
                        size += f.stat().st_size
                if size > WEIGHT_MAX_BYTES:
                    report["weight"].append(f"{size} bytes > {WEIGHT_MAX_BYTES}")
            # Totals: the basket bar must show the published sum for each built model.
            if width == 390 and page.locator(".basket").count():
                for model, want in EXPECTED_TOTALS.items():
                    page.evaluate("m => localStorage.setItem('fm-model', m)", model)
                    page.goto(url + "#handle")
                    page.reload()
                    page.wait_for_timeout(150)
                    got = page.locator(".basket").get_attribute("data-total-all") or ""
                    if want not in got:
                        report["totals"].append(f"{model}: expected {want}, got '{got}'")
                    # Only the chosen model's groups may be visible.
                    wrong = page.evaluate("""m => [...document.querySelectorAll('.group[data-models]')]
                        .filter(g => !g.hidden !== (' ' + g.dataset.models + ' ').includes(' ' + m + ' '))
                        .map(g => g.querySelector('summary').textContent.trim())""", model)
                    report["totals"] += [f"{model}: filter wrong for '{w}'" for w in wrong]
                page.evaluate("localStorage.clear()")
            ctx.close()

        # No-JS: every live fact must be visible in the rendered text.
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, java_script_enabled=False)
        page = ctx.new_page()
        page.goto(url)
        visible = page.inner_text("body")
        prices, arts, _ = facts(LIVE.read_text())
        for item in sorted(prices | arts):
            if item not in visible:
                report["nojs_content"].append(f"not visible without JS: {item}")
        ctx.close()

        # Print: A4 PDF, count pages.
        ctx = browser.new_context()
        page = ctx.new_page()
        page.goto(url)
        page.emulate_media(media="print")
        pdf = out_dir / "print.pdf"
        page.pdf(path=str(pdf), format="A4", print_background=False)
        pages = len(re.findall(rb"/Type\s*/Page[^s]", pdf.read_bytes()))
        report["meta"]["print_pages"] = pages
        if pages > PRINT_MAX_PAGES:
            report["print_pages"].append(f"{pages} pages > {PRINT_MAX_PAGES}")
        ctx.close()
        browser.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phase", default="dev")
    ap.add_argument("--base", default="5c4bc1a", help="git ref of the last approved live page")
    args = ap.parse_args()

    out_dir = ROOT / "docs" / "screenshots" / f"phase-{args.phase}"
    out_dir.mkdir(parents=True, exist_ok=True)
    gating = ["parity", "live_untouched", "overflow", "external_hosts", "totals", "nojs_content"]
    reported = ["tap_targets", "text_size", "contrast", "print_pages", "weight", "html_validity"]
    report = {k: [] for k in gating + reported}
    report["meta"] = {"phase": args.phase, "commit": git("rev-parse", "--short", "HEAD").strip()}

    check_parity(report["parity"])
    check_live_untouched(args.base, report["live_untouched"])
    check_html(report["html_validity"])
    run_browser(out_dir, report)

    (out_dir / "check.json").write_text(json.dumps(report, indent=2, ensure_ascii=False))
    print(f"{'check':16} {'findings':>8}  gating")
    failed = False
    for k in gating + reported:
        n = len(report[k])
        print(f"{k:16} {n:8}  {'yes' if k in gating else 'no'}")
        failed |= k in gating and n > 0
    print("print pages:", report["meta"]["print_pages"])
    print("RESULT:", "FAIL" if failed else "PASS (gating)")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
