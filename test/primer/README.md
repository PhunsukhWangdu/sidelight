# Local checks

Run from the checkout root. Primer has no runtime package dependencies. Node.js 18+ is needed only for the installer and its tests.

```sh
node --test test/primer-install.test.cjs
PRIMER_TEST_CODEX=1 node --test test/primer-install.test.cjs
```

The second command needs a Codex CLI with `debug prompt-input`. It uses temporary projects and an isolated Codex home, with no model call. It checks **discovery**, not the quality of a model's response.

## Writing quality

Use the [paired reading protocol and sample tasks](comparison.zh-CN.md) to compare article revisions. Run `node --test test/primer-compare.test.cjs` to check packet generation separately.

## Site and film

The generated HTML and media are included for offline viewing. To rebuild, use Python 3.10+, Google Chrome, FFmpeg with libx264, ffprobe and uv. These developer commands may download Python packages. Use a machine with Chinese fonts. The original render used macOS with Songti SC and PingFang SC. Other fonts can change line breaks.

```sh
python3 tools/primer/build.py
uv run --with playwright --with pillow --with numpy python tools/primer/film.py
uv run --with playwright --with pillow python tools/primer/check.py
```

The 30-second film presents the workflow without a case study. It shows the incoming material, the choice of Primer, an audience-specific request, the organization of ideas and the resulting article structure. The request is shared with the page. Chrome renders the motion graphics. The generator adds original synthesized sound, captions and a looping preview in both languages. No recorded model output is implied.

For the current product page, the last command checks the writing request, in-page navigation, installation command, GitHub paths, language switch, media streams and playback. Clipboard checks use an in-memory replacement. These checks cover UI behavior. They cannot show whether a visitor understands the product.

## First Run Review · Primer

Start with an unconfigured Codex home and the repository root after extraction. With Node.js 18+ available, run `node bin/skill.cjs install write-primer` and look for `Installed Primer`. In a fresh chat select Primer, paste your own material and identify the reader. Compare the finished article with that material. Check which parts are attributed, which are interpretations and whether a newcomer can follow the argument without the notes.

A first-run walkthrough of the install path alone can pass even when the video advertises the wrong thing. Separately watch the film without the page. Identify the input, the skill invocation, the returned text and the next action. Treat any claim about comprehension as unverified until someone tries it.
