# Local checks

Run from the checkout root. Primer has no runtime package dependencies. Node.js 18+ is needed only for the installer and its tests.

```sh
node --test examples/primer/tools/install.test.cjs
PRIMER_TEST_CODEX=1 node --test examples/primer/tools/install.test.cjs
```

The second command needs a Codex CLI with `debug prompt-input`. It uses temporary projects and an isolated Codex home, with no model call. It checks **discovery**, not the quality of a model's response.

## Site and film

The generated HTML and media are included for offline viewing. To rebuild, use Python 3.10+, Google Chrome, FFmpeg with libx264, ffprobe and uv. These developer commands may download Python packages. Use a machine with Chinese fonts. The original render used macOS with Songti SC and PingFang SC. Other fonts can change line breaks.

```sh
python3 examples/primer/tools/build.py
uv run --with playwright --with pillow --with numpy python examples/primer/tools/film.py
uv run --with playwright --with pillow python examples/primer/tools/check.py
```

The first command reads the articles and creates the two pages in `docs/primer/`. The film tool uses the real page buttons, captures their states with a larger print layout, then adds a pointer, timing, captions and original synthesized notes and clicks. It overwrites the demo media. No recorded voices or licensed tracks are included. For tests only, run the last command.

## Observed in the first release

| Check | Result |
| --- | --- |
| Skill structure | Skill Creator validator passed. Four files installed intact. |
| Installer | Four tests passed, including collision protection, unchanged project instructions, no global install and discovery in the target only. |
| Desktop and mobile layout | English and Chinese passed at 320, 390, 768, 900 and 1366 CSS pixels in Chrome. Two tap paths, keyboard selection, both answer choices, upper limit, reset, article reveal and language switch exercised. These are browser viewports, not physical phone tests. |
| Video | Both 24 s, 1920 × 1080, H.264 at 24 fps, 48 kHz stereo AAC, timed text and visible captions. Chrome played each to the end, 576 frames. Audio decoded separately with FFmpeg. Peak −9.2 dBFS. Chinese glyphs, comparison rows and reveal checked in extracted frames. |
| Pacing and access | Prompt at 12.6 s, answer at 18.9 s. Sidecar VTT in each language. Both GIFs loop indefinitely. The article and text alternatives remain available without playback. |
| Writing | [Six tasks and revision log](runs.zh-CN.md) · [Reader questions](../field/questions.zh-CN.md) · [Key and edits](key.zh-CN.md). Simulations only. |

The five-row [blank form](../field/feedback.csv) and [invitation draft](../field/invite.zh-CN.md) are for an authorized pilot. Keep filled forms outside the repository. [Short launch copy](../field/posts.md) is draft material only.
