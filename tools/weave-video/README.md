# Weave · 24-second film / 24 秒演示

[English](../../assets/weave/weave.mp4) · [中文](../../assets/weave/weave.zh-CN.mp4) · [Loop / 循环预览](../../assets/weave/weave.gif)

## What the film shows

The captions condense the [seven supplied notes](../../examples/weave/sources.md). The storyboard reads the article titles and the Chinese billing sentence from the public example. At 8 s, the animated pointer traces **207 tokens** to the 113-skill comparison (D) and its scope correction (G). Only new-chat input lengths were compared. At 15 s, a test copy loses the billing caveat. The animation shows how to check the recorded wording for K012 against E and restore it. The clicks, missing-text cue and repair are illustrative. The local checker tests recorded text. A person must still check its meaning.

## 画面与依据

画面缩写了[样例的七段材料](../../examples/weave/sources.md)，从样例读取文章标题和中文计费限定句。第 8 秒点开 **207 tokens**，追到固定 113 个技能的对照记录 D 和限定测试范围的纠正 G。两次新对话只比输入长度，数字沿用样例。第 15 秒在副本删去计费限定句，按 K012 核对原文 E 再补回。点击、标记和补回均为动画示意。脚本可核对已登记的文字，语义仍需人工判断。

## Rebuild / 重新生成

From the repo root on macOS with Node.js, npm and FFmpeg with libx264. This builds in a temporary directory. The skill has no dependency on these video tools.

在仓库根目录运行以下命令，临时安装画布依赖，并在临时目录生成视频。技能本身不依赖这套制作工具。

```sh
work="$(mktemp -d)"
npm install --prefix "$work" --no-save --no-audit --no-fund @napi-rs/canvas@1.2.1
NODE_PATH="$work/node_modules" node tools/weave-video/render.cjs "$work/films"
```

- **Drawing / 绘制** · [draw.cjs](draw.cjs) uses Charter, Georgia, Avenir Next, Menlo, Songti SC and Hiragino Sans GB. These macOS fonts are not bundled. 系统字体未打包，换环境请检查中文字体和换行。
- **Sound / 音效** · [score.cjs](score.cjs) synthesizes an original eight-bar score, paper movement, pencil strokes and a click. 原创八小节配乐、纸张、铅笔和点击声均由代码合成，无外部采样。
- **Encoding / 编码** · [render.cjs](render.cjs) pipes canvas frames to FFmpeg and derives the looping GIF from the English MP4. 传入目录可指定输出位置，省略时会重建仓库中的三份成品。

## Checks / 核验

Node.js 24.11.0 · FFmpeg 8.0.1 · macOS

| Item / 项目 | Result / 实测 |
| --- | --- |
| Both films / 两版视频 | H.264, yuv420p, 1920 × 1080, 30 fps, 720 frames, faststart (`moov` before `mdat`) |
| Duration / 时长 | Video 24.000 s, audio 24.000 s |
| Sound / 声音 | AAC stereo 48 kHz, −19.3 LUFS, true peak −5.9 dBFS |
| GIF | 672 × 378, 7 fps, 168 frames, infinite loop / 无限循环 |
| Playback / 播放 | FFmpeg decoded both streams in full. Checked first and last frames, Chinese glyphs, evidence, omission and repair at a simulated width of 384 px. 两版完整解码，在 384 像素宽的缩略图中检查首尾、中文、证据和查漏画面。 |
