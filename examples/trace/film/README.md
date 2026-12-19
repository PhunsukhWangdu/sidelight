# The page that disappeared

[中文](README.zh-CN.md) · [Watch and change the experiment](https://phunsukhwangdu.github.io/sidelight/trace/) · [English captions](../../../docs/trace/media/lesson-en.vtt)

Pause the English lesson at **00:49**. Both rows have loaded nine pages. The next request is page 5. Which row needs to load it again?

These are the production files for one hand-directed example. Using Trace for another question requires none of this example’s voice model or production tooling.

| Version | English | 简体中文 |
| --- | --- | --- |
| Narrated lesson | [77 seconds](../../../docs/trace/media/lesson-en.mp4) | [88 秒](../../../docs/trace/media/lesson-zh.mp4) |
| Preview | [19 seconds](../../../docs/trace/media/teaser-en.mp4) | [22 秒](../../../docs/trace/media/teaser-zh.mp4) |

## Check the result

From the root of a clone with Node.js 18+, FFmpeg and FFprobe, run the following command. It works offline without npm or Python packages.

```sh
node examples/trace/film/check.cjs
```

The film moves items in a queue. The test independently stores arrival or last-use timestamps, then compares **each step** for both policies and capacities. It also checks all four video and audio streams, matches every caption against the script and checks the posters and GIF.

The request sequence comes from a [UC Davis worked example](https://nob.cs.ucdavis.edu/classes/ecs150-2008-02/handouts/memory/mm-belady.html) with d, c, b, a and e renamed 1 through 5. See [Belady, Nelson and Shedler](https://research.ibm.com/publications/an-anomaly-in-space-time-characteristics-of-certain-programs-running-in-a-paging-machine) for the original observation.

Both rows start empty. A missing page counts once, including the initial loads. The cards show eviction priority. They do not track physical addresses or elapsed time.

| Policy | 3 slots | 4 slots |
| --- | ---: | ---: |
| First in, first out (FIFO) | 9 faults | 10 faults |
| Least recently used (LRU) | 10 faults | 8 faults |

With FIFO, reading page 4 at step 11 leaves `5 3 4` above and `1 2 3 4` below. Only the bottom row has to load 5 on the last step. The numbers depend on the sequence and rule.

## Rebuild the films

[script.json](script.json) stores the requests, headings and complete bilingual narration. Each vertical bar marks a caption break. [voice.py](voice.py) synthesizes locally, caches each take and times every shot. [motion.cjs](motion.cjs) calculates the queues and draws the page movements. [render.cjs](render.cjs) adds synthesized notes, aligns the captions and produces MP4s, four PNGs and the GIF.

The release was rendered on macOS with Node.js 24, Python 3.12, FFmpeg 8 with libx264, Helvetica Neue, Menlo and Hiragino Sans GB. On Linux, install a Chinese font such as Noto Sans CJK SC before rendering. Fonts, speech timing and encoding can vary by platform. Review the result after rebuilding.

Run in a POSIX shell from the repository root. Setup downloads packages and the [Kokoro multilingual v1.0 bundle](https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/kokoro.html) of about 350 MB into a temporary workspace. Choose a fresh workspace if you change the voice model.

```sh
set -eu
work="$(mktemp -d)"
film="$PWD/examples/trace/film"
python3 -m venv "$work/env"
py="$work/env/bin/python"
"$py" -m pip install sherpa-onnx==2.0.4 numpy==2.3.5
npm install --prefix "$work" @napi-rs/canvas@0.1.100
export NODE_PATH="$work/node_modules"
bundle=kokoro-multi-lang-v1_0
curl -fL "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/$bundle.tar.bz2" -o "$work/voice.tar.bz2"
"$py" - "$work/voice.tar.bz2" <<'PY'
import hashlib, sys
with open(sys.argv[1], "rb") as src:
    digest = hashlib.file_digest(src, "sha256").hexdigest()
if digest != "60703707bc05ccd48d60e1eb723f38b07d6e474795a0b6a588d7220400e0f7a4":
    sys.exit("The voice bundle has changed. Check the upstream release before proceeding.")
PY
tar -xjf "$work/voice.tar.bz2" -C "$work"
"$py" "$film/voice.py" "$work/$bundle" "$work/takes"
node "$film/render.cjs" "$work/takes" "$work/media"
node "$film/check.cjs" "$work/media"
printf 'Rebuilt films in %s/media\n' "$work"
```

To render only one version, append its name, such as `lesson-en`, to the render command. The full check expects all four versions. If the request sequence changes, revisit the shot timing, narrated claims and tests together.

## Credits

The videos use original canvas drawings and synthesized tones. Speech was generated locally with stock English and Mandarin voices 3 and 50 from [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) through [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx). The [model card](https://huggingface.co/hexgrad/Kokoro-82M#creative-commons-attribution) credits the training sources and lists the Apache-2.0 license for the model weights. The [inference project](https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE) has its own license. No model, voice weights, fonts or third-party footage are packaged here.

## Narrate another lesson

This optional helper runs in a Sidelight clone. It reads Trace’s standard lesson JSON, speaks each caption on your machine, then lengthens any step that would cut off a spoken line. The input stays unchanged. The new folder contains a synchronized `lesson.json` and mono `voice.wav`. Both may include private information.

Follow [the setup above](#rebuild-the-films) through the `tar` command. In that same shell, run these commands from the repository root. To try your own lesson, change the input path on the second line. The final command needs the [optional MP4 dependencies](../../../skills/trace-concept/references/authoring.md#export-options).

```sh
skill=skills/trace-concept
input="$skill/samples/cache.json"
"$py" "$film/narrate.py" "$work/$bundle" "$input" "$work/spoken"
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node "$skill/scripts/render.cjs" "$work/spoken/lesson.json" --voice "$work/spoken/voice.wav" --formats mp4 --out "$work/movie"
printf 'Movie in %s/movie/trace.mp4\n' "$work"
```

For the other condition, pass `--alternate` to both the Python and Node commands and choose fresh output folders. The helper supports English and Mandarin, including simple whole numbers from 0 to 99. Review names, symbols, units and technical terms by ear. For a difficult line, pass `--spoken wording.json` to Python. Map a step ID to a complete pronunciation-friendly sentence, such as `{"read":"Reading the original price costs one database read. The cup costs seven dollars."}`. This changes speech only. Preserve the meaning of the displayed caption. A missing dictionary word stops the job so you can supply the spoken wording.
