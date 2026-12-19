"""Capture the two interactive pages, score the taps and export video, captions and loops."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import wave

import numpy as np
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[3] / 'docs/primer'
MEDIA = ROOT / 'media'
FPS, LENGTH, RATE = 24, 24, 48000
# Click order is shared by the on-screen pointer, the live DOM and the score.
CLICKS = [(3.85, 0), (5.35, 0), (7.45, 1), (9.05, 1), (12.6, 2), (18.9, 0)]
CUES = [
    (0, 'What does the second f actually do?', '第二个 f 到底做了什么？'),
    (3, 'Same unread message. Watch the blue dot.', '同一封未读邮件，盯住小蓝点。'),
    (5, 'Mark it as read again. The dot stays gone.', '再设一次已读，蓝点没回来。'),
    (7, 'Rewind. This time, flip the current state.', '回到未读。这回，每点一下就翻转一次。'),
    (9, 'The second tap brings the dot back.', '第二下，蓝点又回来了。'),
    (10.7, 'Only “Mark as read” is idempotent for this flag.', '只看标记，“设为已读”是幂等的。'),
    (12.6, 'Volume starts at 20. Which button is idempotent?', '音量从 20 开始。哪个按钮幂等？'),
    (15.7, 'Predict both numbers for each button.', '先想一想，每一行会填哪两个数？'),
    (18.9, 'Set to 30 always gives 30. Add 5 gives 25, then 30.', '设为 30，始终是 30。增加 5，先到 25，再到 30。'),
    (21.7, 'Compare taps one and two on the same button.', '要比的是同一个按钮的两次结果。'),
]


def stamp(t):
    return f'00:00:{t:06.3f}'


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
    for t, notes in [(0,[196,294,370]), (3,[220,330,392]), (6,[247,370,440]),
                     (9,[196,294,392]), (12.6,[147,220,330]), (15.7,[165,247,294]),
                     (18.9,[196,294,370]), (21.7,[147,294,440])]:
        for j, f in enumerate(notes):
            note(t + .14*j, f, 2.25, .115, 1.65, (j-1)*.2)
    for j, (t, _) in enumerate(CLICKS):
        note(t, 1100, .075, .27, 54)
        note(t+.029, 520, .09, .15, 40)
        note(t+.09, [587,587,587,392,494,784][j], .8, .14, 5, .12)
    for i in range(3):
        note(16.1 + i*.88, 988, .25, .055, 19)
    out[-RATE:] *= np.linspace(1,0,RATE)[:,None]
    with wave.open(str(path),'wb') as file:
        file.setparams((2,2,RATE,0,'NONE',''))
        file.writeframes((out*32500).clip(-32767,32767).astype('<i2').tobytes())


def capture(browser, zh, tmp):
    page = browser.new_page(viewport={'width':1920,'height':1080}, reduced_motion='reduce')
    page.goto((ROOT / ('zh-CN.html' if zh else 'index.html')).as_uri())
    page.add_style_tag(path=Path(__file__).with_name('film.css'))
    page.evaluate('''() => {
        const quote = document.createElement('div')
        quote.id = 'quote'
        const text = document.querySelector('blockquote').cloneNode(true)
        text.innerHTML = text.innerHTML.replace('f(f(x)) = f(x)', '<mark>f(f(x)) = f(x)</mark>')
        quote.append(document.querySelector('aside .label').cloneNode(true), text,
                     document.querySelector('aside small').cloneNode(true))
        document.body.append(quote)
        document.querySelector('nav').innerHTML = pick('Synthetic example', '合成示例') + '<strong>$write-primer</strong>'
        const cap = document.createElement('div')
        cap.id = 'caption'
        document.body.append(cap)
    }''')
    frames, positions = {}, []
    for t in sorted({a for a,*_ in CUES} | {a for a,_ in CLICKS}):
        page.locator('#quote').evaluate('(el,hide) => el.hidden=hide', t>=3)
        for tick,row in CLICKS:
            if t != tick:
                continue
            node = page.locator('#next') if row==2 else page.locator('.line button').nth(row)
            if row==2:
                node.evaluate('el => el.click()')
                positions.append(None)
            else:
                box = node.bounding_box()
                positions.append((int(box['x']+box['width']*.86),int(box['y']+box['height']*.64)))
                node.click()
            page.mouse.move(0,0)
        caption = [cue[1+zh] for cue in CUES if cue[0]<=t][-1]
        page.locator('#caption').evaluate('(el,s) => el.textContent=s', caption)
        assert page.evaluate('''() => ['#caption', '#quote', '.sheet'].every(s => {
          const e=document.querySelector(s)
          return e.scrollHeight<=e.clientHeight && e.scrollWidth<=e.clientWidth
        })'''), (zh,t)
        path = tmp / f'{t}.png'
        page.screenshot(path=path)
        frames[t] = Image.open(path).convert('RGB')
    page.close()
    return frames, positions


def overlay(t, frame, positions):
    # Paint at 2x for antialiased pointer and ripple edges.
    layer = Image.new('RGBA',(420,420))
    pen = ImageDraw.Draw(layer)
    for (click,_), pos in zip(CLICKS,positions):
        dt = t - click
        if not pos or not -.47 <= dt < .51:
            continue
        ease = min(1, (.5 - abs(dt))*4)
        x,y = pos[0]+int(30*(1-ease)**2),pos[1]+int(55*(1-ease)**2)
        if 0 <= dt < .44:
            r = int(34+dt*315)
            pen.ellipse((190-r,190-r,190+r,190+r),outline=(46,201,151,int(255*(1-dt/.44))),width=11)
        scale = 1.72 if -.025 <= dt <= .09 else 2
        coords = [(190+int(a*scale),190+int(b*scale)) for a,b in
                  [(0,0),(4,55),(16,41),(30,67),(42,61),(28,36),(48,35),(0,0)]]
        pen.polygon(coords,fill=(165,245,213,int(255*ease)))
        pen.line(coords,fill=(37,16,61,int(255*ease)),width=7,joint='curve')
        ink = layer.resize((210,210),Image.Resampling.LANCZOS)
        frame.paste(ink,(x-95,y-95),ink)
    draw = ImageDraw.Draw(frame)
    draw.rectangle((0,0,round(1920*t/LENGTH),8),fill='#321c4b')
    if 15.7 <= t < 18.9:
        half = int(450*(18.9-t)/3.2)
        draw.rectangle((960-half,1045,960+half,1052),fill='#98e6c3')
    return frame


def export(browser, zh, tmp):
    stem = 'primer.zh-CN' if zh else 'primer'
    frames, pos = capture(browser,zh,tmp)
    frames[9.05].save(MEDIA / ('poster' + ('.zh-CN' if zh else '') + '.jpg'),quality=92)
    lines = ['WEBVTT\n']
    for i,cue in enumerate(CUES):
        end = CUES[i+1][0] if i+1 < len(CUES) else LENGTH
        lines.append(f'{stamp(cue[0])} --> {stamp(end)}\n{cue[1+zh]}\n')
    vtt = MEDIA / f'{stem}.vtt'
    vtt.write_text('\n'.join(lines))
    mp4 = MEDIA / f'{stem}.mp4'
    cmd = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080',
           '-r',str(FPS),'-i','-','-i',str(tmp/'sound.wav'),'-i',str(vtt),
           '-map','0:v','-map','1:a','-map','2:s','-c:v','libx264','-crf','17','-preset','veryfast',
           '-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-c:s','mov_text','-metadata:s:s:0',
           'language='+('zho' if zh else 'eng'),'-movflags','+faststart',str(mp4)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as stream:
        for i in range(FPS*LENGTH):
            t = i/FPS
            k = max(k for k in frames if k<=t)
            img = frames[k].copy()
            if k in (3,12.6) and t-k < .29:
                prev = frames[max(v for v in frames if v<k)]
                shift = int(1920*(1-(t-k)/.29)**3)
                img.paste(prev.crop((1920-shift,0,1920,1080)),(0,0))
                img.paste(frames[k],(shift,0))
            stream.stdin.write(overlay(t,img,pos).tobytes())
        stream.stdin.close()
        if stream.wait():
            raise RuntimeError("FFmpeg failed")
    # Palette after scaling. The loop keeps the full thinking interval.
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(mp4),'-filter_complex',
        'fps=8,scale=832:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=100[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
        '-loop','0',str(MEDIA / f'{stem}.gif')],check=True)


if __name__=='__main__':
    with TemporaryDirectory() as scratch, sync_playwright() as pw:
        tmp = Path(scratch)
        sound(tmp / 'sound.wav')
        browser = pw.chromium.launch(channel='chrome')
        for zh in (False,True):
            export(browser,zh,tmp)
        browser.close()
