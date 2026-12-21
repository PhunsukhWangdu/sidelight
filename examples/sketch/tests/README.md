# Sketch build and test commands

## Reproduce from the repository root

```sh
node examples/sketch/build.cjs --check
SKETCH_TEST_CODEX=1 node --test examples/sketch/tests/sketch.test.cjs
python3 examples/sketch/tests/browser.py --shots /tmp/sketch-screens
```

Node.js 18+ runs the first two commands. Omit the environment variable to skip the optional Codex CLI input check. Browser checks need Python 3.10+, Playwright and Chrome. Change the output folder or omit `--shots` for no retained screenshots. No service is required. One test serves the page on the loopback interface.

After a change to `cases.json` or the renderer, refresh the two embedded blocks with `node examples/sketch/build.cjs`. Compare the four `radar.*.png` captures against `previews/`. To rebuild the clips and GIF, run `python3 examples/sketch/media/build.py` with the above dependencies and FFmpeg, ffprobe and libx264. The source synthesizes the sounds. The original render used Avenir Next, PingFang SC and Menlo on macOS.
