"""Render a 30-second, illustrated Codex workflow from the same draft as the site."""
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
from io import BytesIO
import re
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from sample import Example, MARK, REPO, SITE

MEDIA = SITE / 'media'
FPS, LENGTH, RATE = 24, 30, 48000
CUES = [
    (0, 'Start with a draft that assumes too much.', '这段话，第一次写纪要的人能看懂吗？'),
    (4.5, 'Attach the draft in Codex. Tell Primer who will read it and why.', '在 Codex 附上草稿，告诉 Primer 写给谁、读完要会做什么。'),
    (10.5, 'Read the new opening. A colleague needs an answer.', '看改写后的开头。销售在等你的答复。'),
    (16, 'Compare the titles. What would make you keep reading?', '对照两个标题。哪个更让你想读下去？'),
    (20.5, 'The abstract advice becomes three questions you can use.', '再看结尾。抽象的核验要求，变成了三个能直接问的问题。'),
    (26, 'Find the install guide and star Sidelight on GitHub.', '去 GitHub 查看安装方法。喜欢 Primer，欢迎给 Sidelight 加星。'),
]


def stamp(t):
    return f'00:00:{t:06.3f}'


def scenes(sample):
    t = sample.t
    draft, article = sample.draft, sample.article
    def card(label, title, text):
        return f'<aside><div class="file">{label}</div><h2>{escape(title)}</h2><p>{escape(text)}</p></aside>'
    def spread(label, headline, paper):
        return f'<section><small>{label}</small><h1>{headline}</h1></section>{paper}'
    yield spread('01 &nbsp; / &nbsp; '+t('The draft','原稿'),
                 t('Who’s this<br>draft <em>for?</em>', '这篇草稿<br>写给<em>谁看？</em>'),
                 card(t('Draft excerpt','草稿节选'), draft[0], draft[1]))
    yield f'''<div class="composer"><div class="file">{t('New chat in Codex','新建 Codex 对话')}</div>
        <div class="badge">+ &nbsp; meeting-draft{sample.ext}.md</div>
        <p><code>$write-primer</code> <span class="type">{escape(sample.request)}</span></p>
        <div class="row">{t('Draft attached','已附上原稿')}<div class="send">↑</div></div></div>'''
    yield spread('02 &nbsp; / &nbsp; '+t('The article','成稿节选'),
                 t('Give readers<br>a <em>reason</em><br>to care.', '让读者<br>有理由<br><em>读下去。</em>'),
                 card(t('Primer  /  Opening','Primer  /  文章开头'), article[0], article[1]))
    for k in (0, 2):
        name, i, j, _ = sample.edits[k]
        result = re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>', escape(article[j]))
        if k == 2:
            result = '<strong>'+result.split('<strong>')[1].split('</strong>')[0]+'</strong>'
        yield f'''<div class="edit"><div class="body">
          <section><div class="file">{t('Draft','原稿')} &nbsp; / &nbsp; {name}</div><p>{escape(draft[i])}</p></section>
          <aside><div class="file">Primer &nbsp; / &nbsp; {name}</div>
          <h2 class="{'long' if k else ''}">{result}</h2></aside></div></div>'''
    yield f'''<div class="end">{MARK}<h1>{t('Install from the Sidelight folder.', '在 Sidelight 目录安装 Primer。')}</h1>
           <code>node bin/skill.cjs install write-primer</code><p>{REPO.removeprefix('https://')} ↗</p></div>'''


def capture(browser, sample):
    page = browser.new_page(viewport={'width':1920, 'height':1080})
    style = Path(__file__).with_name('film.css').read_text()
    frames = {}
    for k, content in enumerate(scenes(sample)):
        start, *captions = CUES[k]
        page.set_content(f'''<!doctype html><html lang="{sample.lang}"><style>{style}</style>
        <header><b>{MARK}Primer</b><nav>{sample.t('Illustrative example','示例演示')}<i>$write-primer</i></nav></header>
        <main>{content}</main><footer>{captions[sample.zh]}</footer></html>''')
        page.evaluate("document.fonts.ready")
        assert page.evaluate("""() => [...document.querySelectorAll('main *,footer')].every(el=>{
          const r=el.getBoundingClientRect()
          return r.x>=0 && r.right<=1920 && (el.tagName==='FOOTER' ? el.scrollHeight<=142 : r.top>=154 && r.bottom<=935)
        })"""), (sample.lang,k)
        # Measure each word or glyph on its final line for incremental typing.
        selector = '.type' if k == 1 else ('aside h2' if k in (0,2,3,4) else 'code')
        rects = page.locator(selector).evaluate("""el=>{
          const range=document.createRange()
          range.selectNodeContents(el)
          return [...range.getClientRects()].map(r=>[r.left,r.top,r.width,r.height])
        }""")
        image = Image.open(BytesIO(page.screenshot())).convert('RGB')
        send = page.locator('.send').bounding_box() if k == 1 else None
        frames[start] = image, rects, send
    page.close()
    return frames


def animate(frames, t):
    start = max(v for v in frames if v<=t)
    base, rects, send = frames[start]
    age = t-start
    img = base.copy()
    draw = ImageDraw.Draw(img)
    if start == 4.5:
        progress = min(1,max(0,(age-.35)/2.65))
        left = progress*sum(r[2] for r in rects)
        for x,y,w,h in rects:
            if left < w:
                edge = round(x+max(0,left))
                draw.rectangle((edge,round(y),round(x+w)+2,round(y+h)),fill='#fffdf6')
                if left>=0:
                    draw.line((edge,y,edge,y+h),fill='#321c4b',width=4)
            left -= w
        if 5.05<age<5.75:
            r = 47+int((age-5.05)*33)
            x = send['x'] + send['width']/2
            y = send['y'] + send['height']/2
            draw.ellipse((x-r,y-r,x+r,y+r),outline='#378969',width=4)
    elif start in (0,10.5,16):
        x,y,w,h = rects[-1]
        width = int(w*min(1,max(0,(age-.45)/1.1)))
        if width:
            draw.line((x,y+h+3,x+width,y+h-3),fill='#429574',width=8)
    if start and age<.38:
        prev = frames[max(v for v in frames if v<start)][0]
        edge = round(1920*(1-age/.38)**3)
        if edge:
            img.paste(prev.crop((0,0,edge,1080)),(0,0))
            draw.rectangle((edge,0,edge+14,1080),fill='#98e6c3')
    draw.rectangle((0,0,round(1920*t/LENGTH),7),fill='#42a684')
    return img


def sound(path):
    # Original damped plucks and switch clicks. No samples or system voices.
    out = np.zeros((RATE * LENGTH, 2))
    def note(start, freq, duration, amp, decay, pan=0):
        i = round(start * RATE)
        t = np.arange(min(round(duration * RATE), len(out) - i)) / RATE
        envelope = (1 - np.exp(-700*t)) * np.exp(-t * decay) * np.minimum(1, (duration-t)*35)
        x = 2 * np.pi * freq * t
        y = (np.sin(x) + .21*np.sin(2.005*x) + .09*np.sin(3*x)) * envelope * amp
        out[i:i+len(t)] += y[:,None]*np.array([1-pan, 1+pan])
    chords = [(196,294,370), (220,330,392), (247,370,440), (196,294,392),
              (147,220,330), (165,247,294), (196,294,370), (147,294,440)]
    for i in range(15):
        for j, f in enumerate(chords[i%8]):
            note(2*i+.14*j, f, 2.25, .105, 1.65, (j-1)*.2)
    for t, *_ in CUES:
        note(t+.38, 784, 1.2, .09, 4)
    for i in range(14):
        note(4.9+i*.19, 610+i%4*75, .08, .036, 44)
    out[-RATE:] *= np.linspace(1,0,RATE)[:,None]
    with wave.open(str(path),'wb') as file:
        file.setparams((2,2,RATE,0,'NONE',''))
        file.writeframes((out*32500).clip(-32767,32767).astype('<i2').tobytes())


def export(browser, zh, tmp):
    stem = 'primer.zh-CN' if zh else 'primer'
    frames = capture(browser,Example(zh))
    frames[10.5][0].save(MEDIA / ('poster' + ('.zh-CN' if zh else '') + '.jpg'),quality=92)
    lines = ['WEBVTT\n']
    for i,cue in enumerate(CUES):
        end = CUES[i+1][0] if i+1 < len(CUES) else LENGTH
        lines.append(f'{stamp(cue[0])} --> {stamp(end)}\n{cue[1+zh]}\n')
    vtt = MEDIA / f'{stem}.vtt'
    vtt.write_text('\n'.join(lines))
    mp4 = MEDIA / f'{stem}.mp4'
    cmd = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080',
           '-r',str(FPS),'-i','-','-i',str(tmp/'sound.wav'),'-i',str(vtt),
           '-map','0:v','-map','1:a','-map','2:s','-c:v','libx264','-crf','19','-preset','veryfast',
           '-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-c:s','mov_text','-metadata:s:s:0',
           'language='+('zho' if zh else 'eng'),'-movflags','+faststart',str(mp4)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as stream:
        for i in range(FPS*LENGTH):
            t = i/FPS
            stream.stdin.write(animate(frames,t).tobytes())
        stream.stdin.close()
        if stream.wait():
            raise RuntimeError("FFmpeg failed")
    # Palette after scaling. The loop keeps the full product workflow.
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(mp4),'-filter_complex',
        'fps=6,scale=880:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=100[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
        '-loop','0',str(MEDIA / f'{stem}.gif')],check=True)


if __name__=='__main__':
    with TemporaryDirectory() as scratch, sync_playwright() as pw:
        tmp = Path(scratch)
        sound(tmp / 'sound.wav')
        browser = pw.chromium.launch(channel='chrome')
        for zh in (False,True):
            export(browser,zh,tmp)
        browser.close()
