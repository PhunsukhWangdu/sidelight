"""Exercise the two local pages, including real-time video playback with Chrome."""
from pathlib import Path
import json
import subprocess
from playwright.sync_api import sync_playwright
from PIL import Image
from sample import Example, writing_request

ROOT = Path(__file__).resolve().parents[3] / 'docs/primer'
REPO = 'https://github.com/PhunsukhWangdu/sidelight'


def check_media(stem):
    path = ROOT / 'media' / stem
    meta = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams',
                                               '-of','json',str(path)+'.mp4']))
    v, a, s = meta['streams']
    assert (v['codec_name'],v['width'],v['height'],float(v['duration'])) == ('h264',1920,1080,30)
    assert a['codec_name']=='aac' and a['channels']==2 and float(a['duration'])>=29.9
    assert s['codec_name']=='mov_text' and float(s['duration'])==30
    audio = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path)+'.mp4',
                                     '-map','0:a','-ac','1','-f','s16le','-'])
    assert 3000 < max(memoryview(audio).cast('h')) < 32767
    with Image.open(str(path)+'.gif') as gif:
        assert gif.info['loop']==0 and gif.n_frames>=180


def exercise(page, zh, width):
    page.set_viewport_size({'width':width,'height':850})
    page.goto((ROOT / ('zh-CN.html' if zh else 'index.html')).as_uri())
    page.wait_for_load_state('networkidle')
    assert page.locator('#read').get_attribute('open') is None
    assert 'codex' not in (page.title() + page.locator('.hero').inner_text()).lower()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (zh, width)
    page.locator('.hero a[href="#read"]').click()
    assert page.url.endswith('#read')
    for selector in ('nav .star', 'article a[href^="https://github.com"]', 'footer .star'):
        link = page.locator(selector)
        assert link.is_visible() and link.get_attribute('href') == REPO
    assert page.locator('nav .star').bounding_box()['y'] < 100
    assert page.locator('.brief').inner_text() == Example(zh).request
    sample = Example(zh)
    for n, (_, i, j, _) in enumerate(sample.edits):
        button = page.locator('.choices button').nth(n)
        button.press('Enter')
        assert button.get_attribute('aria-pressed') == 'true'
        assert page.locator('.pair:visible').count() == 1
        panel = page.locator(f'#edit-{n}')
        assert panel.locator('blockquote').text_content() == sample.draft[i]
        assert panel.locator('.rewrite').text_content() in sample.article[j]
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (zh, width)
    page.locator('[data-copy=trial]').click()
    assert page.evaluate('window.copied') == sample.prompt
    page.locator('.manuscript a[href="#texts"]').click()
    assert page.url.endswith('#texts')
    assert page.locator('article h2').text_content() == sample.article[0]
    assert page.locator('article p').all_text_contents() == [s.replace('**', '') for s in sample.article[1:]]
    page.locator('.hero .jump').click()
    assert page.url.endswith('#try')
    for key, value in [('command', 'node bin/skill.cjs install write-primer'), ('request', writing_request(zh))]:
        page.locator(f'[data-copy={key}]').click()
        assert page.evaluate('window.copied') == value
    assert page.locator('#film video').is_visible()
    print('OK',page.title(),width,flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    issues, pages = [], []
    for zh in (False,True):
        check_media('primer.zh-CN' if zh else 'primer')
        page = browser.new_page()
        # Check exactly what would be copied without touching the system clipboard.
        page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.copied=t}}})")
        page.on('pageerror',lambda e: issues.append(str(e)))
        page.on('console',lambda m: issues.append(m.text) if m.type=='error' else None)
        for w in (320,390,768,900,1366):
            exercise(page, zh, w)
        page.locator('.lang').click()
        assert page.locator('html').get_attribute('lang') == ('en' if zh else 'zh-CN')
        page.go_back()
        page.set_viewport_size({'width':390 if zh else 1366,'height':844})
        player = page.locator('video')
        player.scroll_into_view_if_needed()
        player.evaluate('v => { v.muted = true }')
        page.locator('.play').click()
        page.wait_for_function("document.querySelector('video').currentTime > 0")
        pages.append(page)
    for page in pages:
        page.wait_for_function("document.querySelector('video').ended",timeout=40000)
        info = page.locator('video').evaluate('v => [v.currentTime,v.videoWidth,v.videoHeight,v.getVideoPlaybackQuality().totalVideoFrames]')
        assert info[:3]==[30,1920,1080] and info[3]>=700, info
        print('Played to end', info)
    browser.close()
    assert not issues, issues
