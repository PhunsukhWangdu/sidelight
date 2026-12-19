"""Build, unpack and read all synthetic editions offline. Run from the repo root."""

import json
import os
import subprocess
import tempfile
import zipfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
EXAMPLES = ROOT / "examples/folio"
CLI = ROOT / "skills/layout-article/scripts/folio.cjs"
WIDTHS = [320, 390, 768, 1440]
SAMPLES = {"mail": 1, "mail.en": 1, "counts": 1, "tutorial": 2,
           "story": 1, "long": 1, "notice": 0, "unknown": 0}


def check(page, root, name, count):
    source = EXAMPLES / (name + (".txt" if name == "notice" else ".md"))
    plan = EXAMPLES / (name + ".json")
    out = root / name
    subprocess.run(["node", CLI, "build", source, out] +
                   (["--plan", plan] if plan.exists() else []), check=True)
    folder = out / "unpacked"
    with zipfile.ZipFile(out / "folio.zip") as archive:
        assert archive.testzip() is None
        archive.extractall(folder)
    state = json.loads((folder / "folio.json").read_text(encoding="utf8"))
    assert not state["warnings"] and len(state["figures"]) == count
    assert source.read_bytes() == (folder / state["source"]["file"]).read_bytes()
    for file in ["index.html", "reader.html", "wechat.html"]:
        page.goto((folder / file).as_uri())
        page.wait_for_load_state("load")
        expected = [b["id"] for b in state["blocks"]]
        assert expected == page.locator("[data-block]").evaluate_all("es => es.map(e => e.id)")
        assert page.locator("article img").count() == count
        assert page.locator("article img").evaluate_all("""es => es.every(e =>
            e.complete && e.naturalWidth > 0 && e.alt !== '')""")
        if file == "reader.html":
            assert page.locator("img").evaluate_all("es => es.every(e => e.src.startsWith('data:image/'))")
        assert page.locator('a[href^="#"]').evaluate_all("""es => es.every(e =>
            document.getElementById(decodeURIComponent(e.hash.slice(1))))""")
        for item in state["figures"]:
            if item["type"] != "original":
                figure = page.locator("#fig-" + item["id"])
                assert figure.evaluate("f => f.previousElementSibling.id") == item["after"]
                assert item["caption"] in figure.locator("figcaption").inner_text()
        for width in WIDTHS:
            page.set_viewport_size({"width": width, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name, file, width)
            assert page.locator("img").evaluate_all("""es => es.every(e => {
              const r = e.getBoundingClientRect()
              return r.left >= 0 && r.right <= innerWidth && r.width > 220
            })""")
            if file == "index.html" and width == 390 and os.environ.get("FOLIO_PROOFS"):
                page.screenshot(path=Path(os.environ["FOLIO_PROOFS"]) / (name + ".png"), full_page=True)
            if name == "tutorial" and width == 320 and file != "wechat.html":
                assert page.locator(".scroll").evaluate("e => e.scrollWidth > e.clientWidth")
        if file == "wechat.html":
            page.get_by_role("button").click()
            assert page.evaluate("window.selectionOK")
        elif name == "long":
            page.locator("nav a").nth(1).click()
            page.locator("#fnref2").click()
            assert page.url.endswith("#fn2")
            page.locator("#fn2 a").last.click()
            assert page.url.endswith("#fnref2:1")


with sync_playwright() as p, tempfile.TemporaryDirectory() as temp:
    browser = p.chromium.launch(channel=os.environ.get("BROWSER_CHANNEL"))
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.set_default_timeout(8000)
    page.on("requestfailed", lambda req: errors.append(req.url))
    # Verify the exact copy range without touching the system clipboard.
    page.add_init_script("""document.execCommand = command => {
        const selection = window.getSelection()
        window.selectionOK = command === 'copy' && selection.rangeCount === 1 &&
          selection.getRangeAt(0).commonAncestorContainer === document.querySelector('article')
        return window.selectionOK
    }""")
    for name, count in SAMPLES.items():
        check(page, Path(temp), name, count)
        print("Passed", name, flush=True)
    assert not errors, errors
    browser.close()
    print("Checked 8 extracted bundles, 3 reading surfaces and 4 widths.")
