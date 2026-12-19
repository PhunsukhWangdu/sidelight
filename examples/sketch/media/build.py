# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright==1.66.1"]
# ///
"""Rebuild from the local renderer with 'uv run build.py'. Requires Chrome, Node and FFmpeg.
For a quick proof, 'uv run build.py --proof' writes selected frames under proof/.
The published cut uses Avenir Next, PingFang SC and Menlo on macOS.
"""
import argparse
import array
import json
import math
from pathlib import Path
import random
import subprocess
import tempfile
import wave

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
RATE, FPS, SECONDS = 48000, 30, 21
LANGS = ['en', 'zh-CN']


def soundtrack(path):
    """Original deterministic paper strokes, taps and short bell notes."""
    signal = [0.] * (RATE * SECONDS)
    rng = random.Random(142)
    for start, duration in [(1.08, .22), (1.27, .26), (3.65, .45), (8.83, .34), (12.28, .24), (17, .43)]:
        low = 0.
        for i in range(round(RATE * duration)):
            x = i / RATE / duration
            low = low * .78 + .22 * rng.uniform(-1., 1.)
            signal[round(start * RATE) + i] += .30 * low * math.sin(math.pi * x) ** 2
    for start, freq, duration, gain in [
        (1.12, 330, .15, .14), (1.28, 440, .16, .13),
        (3.94, 392, .42, .18), (4.05, 587, .51, .15), (4.17, 784, .62, .15),
        (8.74, 880, .09, .18), (8.78, 330, .14, .21), (9.17, 523, .4, .17),
        (12.41, 392, .4, .17), (12.52, 523, .53, .19), (12.64, 659, .7, .13),
        (17.32, 262, 1.28, .16), (17.47, 392, 1.08, .14), (17.65, 523, 1.19, .16),
        (17.78, 784, 1.45, .10),
    ]:
        for i in range(round(duration * RATE)):
            t = i / RATE
            phase = math.tau * freq * t
            envelope = min(1., t / .004) * (1 - t / duration) ** 3
            signal[round(start * RATE) + i] += gain * envelope * (math.sin(phase) + .28 * math.sin(2.01 * phase))
    with wave.open(str(path), 'wb') as out:
        out.setparams((1, 2, RATE, 0, 'NONE', ''))
        out.writeframes(array.array('h', (round(x * 32767) for x in signal)).tobytes())


def model(lang):
    # Only these trusted repository modules produce markup. The prose stays plain text.
    js = """
      const {render, css} = require('../../../skills/answer-map/scripts/render.cjs')
      const item = require('../cases.json').rollout[process.argv[1]]
      const maps = [item.before, item.after].map(x => render(x.map))
      process.stdout.write(JSON.stringify({item, maps, css}))
    """
    return json.loads(subprocess.check_output(['node', '-e', js, lang], cwd=HERE))


def video(page, lang, path, sound):
    command = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(FPS),
               '-vcodec', 'png', '-i', '-', '-i', str(sound),
               '-vf', 'scale=out_color_matrix=bt709,format=yuv420p',
               '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
               '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-tune', 'animation',
               '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', str(path)]
    # Use a fresh browser raster for each animated frame, reuse identical hold frames.
    holds = [(0, 1.05), (1.82, 3.6), (4.85, 7.87), (9.75, 12.2), (13.32, 16.95), (18.23, SECONDS)]
    previous = None
    with subprocess.Popen(command, stdin=subprocess.PIPE) as proc:
        for i in range(SECONDS * FPS):
            t = i / FPS
            clock = next((a for a, b in holds if a <= t < b), t)
            if clock != previous:
                page.evaluate('t => seek(t)', clock)
                frame = page.screenshot()
                previous = clock
            proc.stdin.write(frame)
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f'Unable to encode {lang}')
    probe = json.loads(subprocess.check_output(['ffprobe', '-loglevel', 'error', '-show_streams',
                                                '-show_format', '-of', 'json', str(path)]))
    v, a = probe['streams']
    assert (v['codec_name'], v['width'], v['height'], v['pix_fmt']) == ('h264', 1920, 1080, 'yuv420p')
    assert a['codec_name'] == 'aac' and int(v['nb_frames']) == FPS * SECONDS
    buf = path.read_bytes()
    assert 0 < buf.index(b'moov') < buf.index(b'mdat')
    subprocess.run(['ffmpeg', '-xerror', '-loglevel', 'error', '-i', str(path), '-f', 'null', '-'], check=True)
    print(path.name, probe['format']['duration'], 's,', len(buf), 'bytes', flush=True)


def preview(video_path, gif_path):
    filters = ('setpts=0.67*PTS,fps=10,scale=768:432:flags=lanczos,split[a][b];'
               '[a]palettegen[p];[b][p]paletteuse=dither=none:diff_mode=rectangle')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video_path), '-filter_complex',
                    filters, '-loop', '0', str(gif_path)], check=True)
    subprocess.run(['ffmpeg', '-xerror', '-loglevel', 'error', '-i', str(gif_path), '-f', 'null', '-'], check=True)
    print(gif_path.name, gif_path.stat().st_size, 'bytes')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--proof', action='store_true', help='inspect frames without encoding')
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(dir=HERE) as scratch, sync_playwright() as pw:
        work = Path(scratch)
        sound = work / 'sketch.wav'
        if not args.proof:
            soundtrack(sound)
        browser = pw.chromium.launch(channel='chrome')
        for lang in LANGS:
            page = browser.new_page(viewport={'width': 1920, 'height': 1080}, offline=True)
            page.set_content((HERE / 'stage.html.in').read_text(encoding='utf-8'))
            print(lang, page.evaluate('data => setup(data)', {**model(lang), 'lang': lang}), flush=True)
            if args.proof:
                folder = HERE / 'proof'
                folder.mkdir(exist_ok=True)
                for t in (0, 2, 5, 9, 10, 14, 20):
                    page.evaluate('t => seek(t)', t)
                    page.screenshot(path=folder / f'{lang}.{t}.png')
            else:
                video(page, lang, work / f'sketch.{lang}.mp4', sound)
            page.close()
        browser.close()
        if not args.proof:
            preview(work / 'sketch.en.mp4', work / 'sketch.gif')
            for asset in [*(work.glob('*.mp4')), work / 'sketch.gif']:
                asset.replace(HERE / asset.name)


if __name__ == '__main__':
    main()
