"""A topic-free illustrated product walkthrough. Render the same story in both languages."""
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
from io import BytesIO
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
from content import MARK, REPO, SITE, writing_request

MEDIA = SITE / 'media'
FPS, LENGTH, RATE = 24, 30, 48000
CUES = [
    (0, 'Your notes overlap. A new reader has no idea where to start.', '笔记、聊天记录、草稿堆在一起，读者很难看出重点。'),
    (5, 'Select Primer, add your material and say who will read it.', '在 AI 助手里选用 Primer，贴上材料，告诉它写给谁看。'),
    (12, 'Primer connects related ideas and fills in the missing transitions.', 'Primer 合并重复的内容，讲清各段之间的联系。'),
    (18, 'You get a complete article that a newcomer can follow.', '你拿到的是一篇有头有尾、新手也能读懂的文章。'),
    (25, 'Get Primer on GitHub. If it helps, star Sidelight.', '去 GitHub 获取 Primer。觉得好用，欢迎给 Sidelight 加星。'),
]


def stamp(t):
    return f'00:00:{t:06.3f}'


def scenes(zh):
    def t(en, cn):
        return cn if zh else en

    def left(title, body):
        return f'<div class="left"><h1>{title}</h1><p>{body}</p></div>'

    sources = t(['Notes','Chat excerpts','Drafts'], ['笔记','聊天摘录','草稿'])
    shades = ['#ffc796','#c8b6f4','#98e6c3']
    pile = '<div class="pile">' + ''.join(
        f'<div class="note"><b>{name}</b><i></i><i></i><i></i><i></i></div>'
        for name in sources) + '</div>'
    yield left(t('Lots of notes.<br><em>Where to start?</em>', '材料一大堆，<br><em>从哪儿写起？</em>'),
               t('The key points are scattered across drafts and conversations.', '同一个观点说了好几遍，最重要的那句话却埋在聊天记录里。')) + pile

    files = ''.join(f'<b style="--shade:{shades[k]};--delay:{.3+k*.32}s">+ {name}</b>'
                    for k,name in enumerate(sources))
    yield f'''<div class="chat"><div class="chat-top">{t('Writing skill','写作技能')}
        <div class="active"><span>✓</span> Primer</div></div><div class="files">{files}</div>
        <p><span class="type">{escape(writing_request(zh))}</span></p><div class="send">↑</div></div>'''

    steps = t(['Find the main question','Group related ideas','Put the steps in order'],
              ['找出核心问题','合并重复观点','理清前因后果'])
    strips = ''.join(f'<div class="strip" style="--start:{dx}px;--offset:{dy}px;--tilt:{a}deg;--shade:{shades[k]};--delay:{k*1.35}s"><b>0{k+1}</b>{steps[k]}</div>'
                     for k,(dx,dy,a) in enumerate([(-40,90,-4),(36,-23,5),(-53,-68,-3)]))
    yield left(t('One question<br><em>ties it together.</em>', '找到贯穿全文的<br><em>那个问题。</em>'),
               t('What does the reader need to know first? What will they ask next?', '读者先要弄清什么？明白这一点后，又会追问什么？')) + f'<div class="stack">{strips}</div>'

    parts = t([('Opening','Why it matters'),('Body','How it works'),('Ending','What to do next')],
              [('开头','为什么值得读'),('正文','一步步讲清原理'),('结尾','读完知道怎么用')])
    body = ''.join(f'<div class="part" style="--shade:{shades[k]};--delay:{.3+k*1.3}s"><b>{label}</b>{text}<i></i><i></i></div>'
                   for k,(label,text) in enumerate(parts))
    yield left(t('One article.<br><em>Easy to follow.</em>', '文章有条理，<br><em>新手也能懂。</em>'),
               t('Each paragraph answers a question raised by the one before it.', '每一段都接得上前一段，第一次接触这个话题的人也能跟上。')) + f'<div class="page"><h2>{t("A title that names the question","标题点出读者关心的问题")}</h2>{body}</div>'

    yield f'''<div class="end">{MARK}<h1>{t('Turn your notes into an article.', '用 Primer，把材料写成文章。')}</h1>
        <div class="star">☆ {t('Star Sidelight on GitHub','去 GitHub 给 Sidelight 加星')} ↗</div>
        <p>{REPO.removeprefix('https://')}</p></div>'''


def poster(browser, zh):
    """Show the transformation without a timeline, controls or a client logo."""
    page = browser.new_page(viewport={'width':1920, 'height':1080})
    style = Path(__file__).with_name('film.css').read_text()
    frames = list(scenes(zh))
    pile = frames[0][frames[0].index('<div class="pile">'):]
    article = frames[3][frames[3].index('<div class="page">'):]
    page.set_content(f'<!doctype html><html lang="{"zh-CN" if zh else "en"}">'
                     f'<style>{style} * {{animation:none!important}}</style>'
                     f'<div class="poster">{pile}<div class="arrow">→</div>{article}</div>')
    page.evaluate("document.fonts.ready")
    path = MEDIA / ('poster.zh-CN.jpg' if zh else 'poster.jpg')
    page.screenshot(path=path, quality=92)
    page.close()


def capture(browser, zh):
    page = browser.new_page(viewport={'width':1920, 'height':1080})
    style = Path(__file__).with_name('film.css').read_text()
    frames = {}
    for k, content in enumerate(scenes(zh)):
        start, *captions = CUES[k]
        page.set_content(f'''<!doctype html><html lang="{'zh-CN' if zh else 'en'}"><style>{style}</style>
        <header><b>{MARK}Primer</b><span>{'写作技能  /  使用流程' if zh else 'Writing skill  /  How it works'} &nbsp; {k+1} / 5</span></header>
        <main>{content}</main><footer>{captions[zh]}</footer></html>''')
        page.evaluate("""async () => {
          await document.fonts.ready
          window.moves=document.getAnimations()
          for(const m of moves){m.pause();m.currentTime=8000}
        }""")
        assert page.evaluate("""() => [...document.querySelectorAll('main *,footer')].every(el=>{
          const r=el.getBoundingClientRect()
          return r.x>=0 && r.right<=1920 && (el.tagName==='FOOTER' ? el.scrollHeight<=142 : r.top>=145 && r.bottom<=938)
        })"""), ('layout',zh,k)
        # Capture only motion intervals. Hold the settled frames at full frame rate.
        intervals = [[(0,1.9)],[(.3,1.4),(5.8,6.6)],[(j*1.35,j*1.35+.82) for j in range(3)],
                     [(.3+j*1.3,.88+j*1.3) for j in range(3)],[(.55,1.2)]][k]
        rects = page.locator('.type').evaluate("""el=>{
            const r=document.createRange()
            r.selectNodeContents(el)
            return [...r.getClientRects()].map(b=>[b.left,b.top,b.width,b.height])
        }""") if k==1 else []
        for tick in sorted({0,*[i for a,b in intervals for i in range(round(a*FPS),round(b*FPS)+2)]}):
            page.evaluate('(time)=>{for(const m of moves)m.currentTime=time}',tick*1000/FPS)
            frames[start+tick/FPS] = page.screenshot(), rects
    page.close()
    return frames


def animate(frames, t):
    key = max(v for v in frames if v <= t)
    data, rects = frames[key]
    img = Image.open(BytesIO(data)).convert('RGB')
    draw = ImageDraw.Draw(img)
    if rects and t<10:
        left = max(0,(t-6.45)/3.55)*sum(r[2] for r in rects)
        for x,y,w,h in rects:
            if left<w:
                edge = round(x+max(0,left))
                draw.rectangle((edge,round(y),round(x+w)+2,round(y+h)),fill='#fffdf6')
                if left>=0:
                    draw.line((edge,y,edge,y+h),fill='#321c4b',width=4)
            left -= w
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
        note(6.45+i*.245, 610+i%4*75, .08, .036, 44)
    out[-RATE:] *= np.linspace(1,0,RATE)[:,None]
    with wave.open(str(path),'wb') as file:
        file.setparams((2,2,RATE,0,'NONE',''))
        file.writeframes((out*32500).clip(-32767,32767).astype('<i2').tobytes())


def export(browser, zh, tmp):
    stem = 'primer.zh-CN' if zh else 'primer'
    frames = capture(browser,zh)
    poster(browser,zh)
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
