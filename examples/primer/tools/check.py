"""Exercise the two local pages, including real-time video playback with Chrome."""
from pathlib import Path
import json
import subprocess
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parents[3] / 'docs/primer'
REPO = 'https://github.com/PhunsukhWangdu/sidelight'


def check_media(stem):
    path = ROOT / 'media' / stem
    meta = json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams',
                                               '-of','json',str(path)+'.mp4']))
    v, a, s = meta['streams']
    assert (v['codec_name'],v['width'],v['height'],float(v['duration'])) == ('h264',1920,1080,24)
    assert a['codec_name']=='aac' and a['channels']==2 and float(a['duration'])>=23.9
    assert s['codec_name']=='mov_text' and float(s['duration'])==24
    audio = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path)+'.mp4',
                                     '-map','0:a','-ac','1','-f','s16le','-'])
    assert 3000 < max(memoryview(audio).cast('h')) < 32767
    with Image.open(str(path)+'.gif') as gif:
        assert gif.info['loop']==0 and gif.n_frames>=180


def exercise(page, zh, width):
    page.set_viewport_size({'width':width,'height':850})
    page.goto((ROOT / ('zh-CN.html' if zh else 'index.html')).as_uri())
    page.wait_for_load_state('networkidle')
    for selector in ('nav .star', 'article a[href^="https://github.com"]', 'footer .star'):
        link = page.locator(selector)
        assert link.is_visible() and link.get_attribute('href') == REPO
    assert page.locator('nav .star').bounding_box()['y'] < 100
    assert '$write-primer' in page.locator('.brief').inner_text()
    assert page.locator('.manuscript h2+p').inner_text() == page.locator('article h2+p').inner_text()
    page.locator('.hero .jump').click()
    assert page.url.endswith('#try')
    assert page.locator('#try pre').first.inner_text() == 'node bin/skill.cjs install write-primer'
    assert page.locator('#try pre').last.inner_text().startswith('$write-primer ')
    page.locator('.manuscript a[href="#read"]').click()
    assert page.url.endswith('#read')
    assert page.locator('article details p').first.is_hidden()
    page.locator('summary').click()
    assert '30' in page.locator('article details p').first.inner_text()
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), (zh,width)
    fits()
    read, unread = ('已读','未读') if zh else ('Read','Unread')
    for choice in (0,1):
        buttons = page.locator('.line button')
        vals = page.locator('.line span')
        assert vals.all_inner_texts()==[unread,'?','?',unread,'?','?']
        for row in (1,0,1,0):
            buttons.nth(row).click()
        assert vals.all_inner_texts()==[unread,read,read,unread,read,unread]
        fits()
        page.locator('#next').click()
        assert vals.all_inner_texts()==['20','?','?']*2
        buttons.nth(choice).press('Enter')
        assert vals.all_inner_texts()==['20','30','30','20','25','30']
        assert ('25' in page.locator('#hint').inner_text())
        fits()
        page.locator('#next').click()
        assert vals.all_inner_texts()==['100','30','30','100','100','100']
        fits()
        page.locator('#reset' if choice else '#next').click()
    print('OK',page.title(),width,flush=True)


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    issues, pages = [], []
    for zh in (False,True):
        check_media('primer.zh-CN' if zh else 'primer')
        page = browser.new_page()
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
        player.evaluate('''async v => {v.muted=true; await v.play()}''')
        pages.append(page)
    for page in pages:
        page.wait_for_function("document.querySelector('video').ended",timeout=40000)
        info = page.locator('video').evaluate('v => [v.currentTime,v.videoWidth,v.videoHeight,v.getVideoPlaybackQuality().totalVideoFrames]')
        assert info[:3]==[24,1920,1080] and info[3]>=500, info
        print('Played to end', info)
    browser.close()
    assert not issues, issues
