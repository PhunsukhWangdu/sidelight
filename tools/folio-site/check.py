"""Run with Python Playwright and Chromium, or set BROWSER_CHANNEL=chrome."""

import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "docs/folio"
WIDTHS = (320, 390, 768, 1440)


def check(page, name, width):
    zh = "zh-CN" in name
    source = (ROOT / "examples/folio" / ("mail.md" if zh else "mail.en.md")).read_text(encoding="utf8")
    blocks = [re.sub(r"^#+ ", "", block) for block in source.strip().split("\n\n")]
    article = page.locator("#article")
    paths = page.locator("#paths")

    page.set_viewport_size({"width": width, "height": 844})
    page.goto((SITE / name).as_uri())
    page.wait_for_load_state("networkidle")
    assert page.locator("header [hreflang]").get_attribute("hreflang") == ("en" if zh else "zh-CN")

    def fits():
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert page.locator("button, .state, .axis > span").evaluate_all(
            "items => items.every(item => item.scrollWidth <= item.clientWidth + 1)"
        )

    def wording():
        assert article.locator(":scope > :is(h1,h2,p)").all_text_contents() == blocks

    if not name.startswith("read"):
        for mode in ["draft", "layout", "illustrated"]:
            page.locator(f"[data-mode={mode}]").click()
            assert paths.is_visible() == (mode == "illustrated")
            assert article.is_visible() == (mode != "draft")
            assert page.locator("#draft").is_visible() == (mode == "draft")
            if mode == "draft":
                assert page.locator("#draft").text_content() == source
            else:
                wording()
            fits()
        for snippet in page.locator(".snippet").all():
            snippet.locator("button").click()
            assert page.evaluate("window.copied") == snippet.locator("code").text_content()

    fits()
    wording()
    assert article.locator("figure").count() == 1
    assert paths.evaluate("figure => figure.previousElementSibling.textContent") == blocks[3]
    assert paths.evaluate("figure => figure.nextElementSibling.textContent") == blocks[4]
    # Verify the visible click labels align with the correct state in both paths.
    assert paths.evaluate("""figure => {
        const y = elem => elem.getBoundingClientRect().top + elem.offsetHeight / 2;
        const axis = [...figure.querySelectorAll('.axis > span')];
        return [...figure.querySelectorAll('.track')].every(track =>
            [...track.querySelectorAll('.state, .total')].every((row,i) =>
                Math.abs(y(axis[i]) - y(row)) < 1));
    }""")
    read, unread = ("已读", "未读") if zh else ("Read", "Unread")
    for action, result in [("set", read), ("toggle", unread)]:
        track = paths.locator(f".{action}")
        assert track.locator(".state").all_text_contents() == [unread, read, result]
        for step, expected in enumerate([unread, read, result]):
            if step:
                track.locator("button").click()
            assert track.locator(".current").text_content() == expected
            assert track.locator(".total").text_content() == str(step)
        assert track.locator("button").is_disabled()
    assert paths.locator(".track .total").all_text_contents() == ["2", "2"]
    paths.locator("#reset").click()
    assert paths.locator(".track .total").all_text_contents() == ["0", "0"]
    assert paths.locator(".current").all_text_contents() == [unread, unread]


with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.environ.get("BROWSER_CHANNEL"))
    page = browser.new_page(reduced_motion="reduce", offline=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Test both copy buttons without replacing the user's clipboard.
    page.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => {window.copied = text}}})")
    for name in ["index.html", "zh-CN.html", "read.html", "read.zh-CN.html"]:
        for width in WIDTHS:
            print(name, width, flush=True)
            check(page, name, width)
    assert not errors, errors
    browser.close()
