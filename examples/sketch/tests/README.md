# What was checked

## Reproduce from the repository root

```sh
node examples/sketch/build.cjs --check
SKETCH_TEST_CODEX=1 node --test examples/sketch/tests/sketch.test.cjs
python3 examples/sketch/tests/browser.py --shots /tmp/sketch-screens
```

Node.js 18+ runs the first two commands. Omit the environment variable to skip the optional Codex CLI input check. Browser checks need Python 3.10+, Playwright and Chrome. Change the output folder or omit `--shots` for no retained screenshots. No service is required. One test serves the page on the loopback interface.

After a change to `cases.json` or the renderer, refresh the two embedded blocks with `node examples/sketch/build.cjs`. Compare the four `radar.*.png` captures against `previews/`. To rebuild the clips and GIF, run `python3 examples/sketch/media/build.py` with the above dependencies and FFmpeg, ffprobe and libx264. The source synthesizes the sounds. The original render used Avenir Next, PingFang SC and Menlo on macOS.

## Recorded checks

| Layer | Observed result | Limit |
| --- | --- | --- |
| Skill discovery | 11 Node checks passed, including installation into a temporary project with an isolated Codex home. Codex CLI 0.179.0-alpha.5.1 listed the skill once without inserting the full body. | Prompt inspection makes no model call. |
| Case data | The 120-skill and 113-skill samples stay separate. Both Radar exits join at ⑤. In the export trial, equality changes the selected outcome from ⑤ to ④. | These are supplied observations and an illustrative rule. The token estimates were not remeasured. |
| Independent answers | [First pass and retests](forward.zh-CN.md) cover technical text, forks, choices, faults, inversion, small questions, missing input, disputed facts and multi-turn edits. | Replies vary. A first pass overruled an ambiguous option. Check each rejection against the original wording. |
| Browser | Chrome 159 opened the standalone file in 64 states across four viewports (320, 390, 1024 and 1440 px), two languages, two themes, two cases and two revisions. The lowest measured text contrast was 6.01∶1 against solid backgrounds. | Mobile viewports were emulated. Decorative dots and anti-aliasing are outside the contrast calculation. |
| Interaction | Tapping ②, keyboard collapse, changing a step, undo, language switch, and a local HTTP deep link worked. The first screen links to the skill source and the matching installation guide in both languages. The offline page made no network requests. | The page uses fixed examples. Its buttons do not invoke a model or change settings. |
| Renderer | 12 separate light/dark checks covered bilingual Radar maps, an uncertain cause and long literal markup. Labels wrapped and the script text stayed inert. | No inline Mermaid host was tested. Use text for structures the local renderer cannot represent. |
| Media | Both 21-second clips decoded completely. Each contains 630 frames at 1920×1080, 30 fps, H.264 yuv420p, AAC 48 kHz, with the MP4 index first. The 768×432 GIF also decoded. | Inspected first, last and intermediate frames at desktop and phone sizes. Interaction is simulated. |

No human timing or comprehension data was collected. A ten-second reading goal has yet to be tested.
