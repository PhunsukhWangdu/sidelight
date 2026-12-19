# Trace · Show the step that changes the answer

**Two people like the same post. How could the counter go from 10 to 11?** Ask Codex for a diagram, a playable explanation or a walkthrough you can pause and replay. Trace follows one example far enough to see where the outcome changes.

[Try the two likes](https://phunsukhwangdu.github.io/sidelight/trace/likes-en.html) · [25-second silent clip](https://phunsukhwangdu.github.io/sidelight/trace/likes-en.mp4) · [Editable SVG](likes-en.svg) · [Install](#install) · [中文](README.zh-CN.md)

[![Two clients read 10 and each writes 11. The second save overwrites the first value.](likes-en.png)](https://phunsukhwangdu.github.io/sidelight/trace/likes-en.html)

In this example each save replaces the entire number. Stop before the second save. Does Bo know that Ada just saved 11? [Inspect the calculation](../../examples/trace/likes.cjs) or [edit the lesson](likes-en.json). The bundled renderer made these files.

## Install

Use Codex and a recent Node.js LTS (18+). [Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) and unzip it. Open a terminal inside the extracted folder, or at the root of your current clone.

```sh
node bin/skill.cjs install trace-concept
```

Start a **new Codex chat** on that device. No other Sidelight skills are required. Try one of these.

```text
$trace-concept Two people like a post at the same time. How could the count rise by only one? Make an offline walkthrough. Pause before the second save and ask me to predict the result.
```

```text
$trace-concept Draw one diagram showing how a cache hit avoids a database query. Label the assumption that makes the saved price safe to reuse.
```

```text
$trace-concept Make a short video of a queue filling faster than it drains. Include captions. Show what changes if one extra worker starts at second 5.
```

You can ask to slow one step or change the input. Codex builds the example. The optional renderer draws supplied states for moving objects and vectors. Other subjects need a custom drawing or animation. It does not infer the answers, synthesize speech or simulate arbitrary systems by itself. Verify assumptions before sharing a lesson.

## First result without a model call

From the repository root, choose a fresh output directory. No npm packages are needed for the default SVG and self-contained HTML.

```sh
node skills/trace-concept/scripts/render.cjs skills/trace-concept/samples/cache.json --out trace-demo
```

Open `trace-demo/trace.html`. Go to the last step and switch between keeping the copy and letting it expire. You should see one versus two database reads. Check `trace.svg`, the key frame, and `trace.txt`, the accessible transcript. The JSON and HTML contain lesson data. Review them before sharing.

## Add PNG or video

In the same working directory, install the optional rasterizer. MP4 also needs FFmpeg with libx264 and FFprobe on your path. Check the fonts for your language.

```sh
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node skills/trace-concept/scripts/render.cjs docs/trace/likes-en.json --out trace-film --formats html,svg,png,mp4
```

The example makes a captioned silent movie and a WebVTT file. Add `--voice narration.wav` with a rights-cleared recording timed to the steps for audio. [Authoring and troubleshooting](../../skills/trace-concept/references/authoring.md) · [More examples](../../examples/trace/engine/README.md).

For automatic speech, the checkout includes an [optional local English and Mandarin narrator](../../examples/trace/film/README.md#narrate-another-lesson). It uses Python 3.12 and a one-time model download of about 350 MB. It can lengthen a step to fit speech. Listen for mispronounced terms.

## A narrated lesson

[Change a memory request](https://phunsukhwangdu.github.io/sidelight/trace/) · [English lesson](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-en.mp4) · [中文讲解](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-zh.mp4) · [Captions](media/lesson-en.vtt) · [Film source](../../examples/trace/film/)

This custom simulation uses the [UC Davis sequence](https://nob.cs.ucdavis.edu/classes/ecs150-2008-02/handouts/memory/mm-belady.html). Pause at read 11. Which row still has page 5? Replay the same reads with the other rule. The example counts page faults, not time. The two films use locally synthesized speech.

## Manage your copy

From the checkout run `node bin/skill.cjs status trace-concept` or `node bin/skill.cjs uninstall trace-concept`. Installation uses the skills directory under `CODEX_HOME` (default `~/.codex`) and refuses to replace existing copies. Removal moves this managed copy to a backup under `sidelight-installs` and leaves your exports and global instructions alone. To update, remove the managed copy, install from a fresh checkout and start a new chat.

[Which step lost you?](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose) Include the topic, expected result and step number. Keep private source material out of public issues.

[Launch examples and reader questions](../../examples/trace/launch.md)
