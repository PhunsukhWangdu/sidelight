# Trace renderer

[简体中文](authoring.zh-CN.md)

In Codex, ask `$trace-concept` a question in ordinary language. Codex researches the topic, builds the example and calls a renderer. These notes are for inspecting or changing the output yourself. The bundled renderer reads a lesson you provide. It has no model, speech service or domain-specific simulator.

## First run

Use Node.js 18+ and start in the directory containing Trace’s `SKILL.md`. Choose a new output path on every run. Absolute paths also work.

```sh
node scripts/render.cjs samples/cache.json --check
node scripts/render.cjs samples/cache.json --out demo
```

Open `demo/trace.html` directly. Press **Play**. At the second shopper, predict how many times the database will be read. Choose **Reveal**, then **Next**. Switch to **Expire the copy**. The read count rises from one to two for the same price. Back, Next, the slider and the left and right arrows revisit individual steps. Reset keeps your chosen condition. Reduced-motion settings skip the interpolated movement.

The same directory contains `trace.svg` (an editable key frame), `trace.json` (source) and `trace.txt` (a timed text alternative and sources). Both the HTML and the source include **all** lesson text and both conditions. Remove private notes before sharing either file. No project server or network connection is needed to open them.

## Export options

`--formats` accepts a comma-separated list of `html,svg,png,mp4`. Source and text always accompany exports. Use `--alternate` to put the second condition first in HTML and use it for the diagram, transcript and film. To render a different key frame, change the `poster` field in the JSON.

PNG and MP4 need a local rasterizer. This optional setup uses npm in your current working directory. It downloads packages. Keep the resulting `.trace-tools` directory where you run the command. No global install is required.

```sh
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node scripts/render.cjs samples/basis.zh.json --formats svg,png --out coordinates
```

MP4 also requires `ffmpeg` with libx264 and `ffprobe` on PATH. The output is 1280 × 720 at 24 fps. Captions appear in the frames and as `trace.vtt`. By default there is **no sound**. To add speech, first time the script to the step lengths in `trace.txt`, then supply a local, authorized WAV using `--voice narration.wav`. The duration must match the sum of the steps within 0.25 s. Verify the spoken words match the captions yourself. A duration check alone cannot do that.

```sh
node scripts/render.cjs samples/cache.json --formats html,svg,png,mp4 --out lesson
node scripts/render.cjs samples/cache.json --alternate --formats mp4 --out expired
```

The renderer uses local fonts. For Chinese, check that a compatible font such as Noto Sans CJK SC is available. To add a font, set `TRACE_FONTS` to local font file paths separated by the system path delimiter. Check that the rendered PNG and MP4 have legible characters. Prefer the HTML or SVG when a native rasterizer, font or video codec is unavailable.

## Write a lesson

Start from [the cache example](../samples/cache.json) for routing a request, or [the coordinates example](../samples/basis.zh.json) for geometric relationships. Derive every state from a model or a verified trace. The renderer checks the data shape and estimates text fit on desktop and mobile. It cannot verify that your model is true.

| Field | Meaning |
| --- | --- |
| `lang`, `title`, `note`, `sources` | Use `en` or `zh-CN` for the controls. Write a short question, a sentence on assumptions and a list of sources or exact model rules. Translate the content yourself. |
| `objects` | One to three short, distinct labels in stable order. Position index 0 always belongs to the first object. |
| `view` and `stations` | For `route`, give two to four station names from left to right. For `vectors`, omit stations. |
| `steps`, `poster` | One to 45 complete states, in order. Use a single state for a still diagram. The poster is a step ID. |
| Each step | Include a unique `id`, short `label`, one-line `caption`, integer `seconds` from 1 to 30 and `positions`. Optional `pause: true` stops HTML playback for a prediction before the following step. In a movie it holds only for the chosen duration. |
| Route positions | One zero-based station index per object. `[0, 2]` puts the first item at the first station and the second at the third. Optional `state` supplies a short value for every station. The dashed path shows the move into this step. |
| Vector positions | One `[x0, y0, x1, y1]` per arrow. Use values from −4 to 4 with up to one decimal place. Coordinates use a fixed background grid. Positive y is upward. |
| Optional `comparison` | Supply `labels` with two condition names and `steps` with a second complete sequence using the same IDs in the same order. The control switches between those precomputed states at the current step. |

Use `--check` after editing. If the title or a label does not fit, shorten it or split the explanation. Name objects distinctly, keep key labels inside the diagram and avoid overlapping vectors. Check that a line between states means something. The viewer eases positions over roughly 0.7 s and shows destination labels. Only the endpoints are measured. The path between them is illustrative.

For more complex scenes, reuse the verified state and build an original diagram or animation. For a network topology, draw labeled SVG groups and directed links. For a race between requests, put each request on its own time axis and animate the shared value only on actual writes. Use a timestamp-driven renderer if exact timing matters. Export and inspect each requested file, including the first and last frames and the prediction point.
