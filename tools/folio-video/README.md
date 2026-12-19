# Folio · One email, two clicks / 一封邮件，连点两次

[English film](../../docs/folio/media/folio.mp4) · [中文演示](../../docs/folio/media/folio.zh-CN.mp4) · [GIF](../../docs/folio/media/folio.gif)

## The 22-second cut / 22 秒分镜

| Time | English | 简体中文 |
| --- | --- | --- |
| 0–6 s | Reflow the opening of a synthetic email story. Underline the question about the second click. | 把合成案例的开头分成标题和段落，画出问第二次点击的那一句。 |
| 6–13 s | Both paths start unread. Two clicks leave the left email read and the right one unread. | 两列都从未读开始。点两次，左边仍为已读，右边回到未读。 |
| 13–16 s | If each click sends one notification, marking the same email as read twice sends two. | 如果每次点击都会发通知，两次“设为已读”仍会发出两条。 |
| 16–22 s | The mobile article responds to two taps on each button. | 在手机成稿上各点两次，看状态和通知数。 |

[The animation](draw.cjs) reads the [English draft](../../examples/folio/mail.en.md) and [Chinese draft](../../examples/folio/mail.md). It compresses the opening into one block, then shows an excerpt and animates the comparison. [The renderer](render.cjs) opens both local reading pages in offline Chrome at 390 CSS pixels and captures all five phone states. [The original score](sound.cjs) synthesizes the music, pencil, page, clicks and notification tones without external samples. Captions are part of the picture.

[绘制脚本](draw.cjs)读取[英文原稿](../../examples/folio/mail.en.md)和[中文原稿](../../examples/folio/mail.md)，先把原文排成一块，再展示开头节选和对照图动效。[渲染脚本](render.cjs)用离线 Chrome 打开两版成稿，按 390 CSS 像素宽度截取操作前后的五个画面。[原创配乐脚本](sound.cjs)合成音乐、铅笔、翻页、点击和通知音，不用外部采样。字幕直接排在画面中。

## Rebuild / 重新制作

Run from the repository root on macOS with Chrome, Node.js, npm, FFmpeg with libx264 and FFprobe. The temporary install only serves the film. Omit the output directory to replace the five files in `docs/folio/media/`. Georgia, Avenir Next, Menlo, Songti SC and Hiragino Sans GB are system fonts. Check line breaks on other systems.

在仓库根目录执行。制作环境为 macOS、Chrome、Node.js、npm、支持 libx264 的 FFmpeg 和 FFprobe。临时依赖仅用于制作演示。省略输出目录会替换 `docs/folio/media/` 中的五个文件。脚本用系统字体，换环境请复查中英文断行。

```sh
work="$(mktemp -d)"
npm install --prefix "$work" --no-save --no-audit --no-fund @napi-rs/canvas@1.2.1 playwright-core@1.66.1
NODE_PATH="$work/node_modules" node tools/folio-video/render.cjs "$work/films"
```

## Playback checks / 播放检查

- Both MP4 files decoded fully. Each contains 660 frames at 1920 × 1080, 30 fps, H.264 yuv420p with faststart and 22 seconds of stereo 48 kHz AAC. Measured −19.8 LUFS and −6.3 dBFS true peak. The looping GIF has 154 frames at 640 × 360.
- An early transition let moving words overlap. A wipe now separates the two layouts. Reviewed both languages at 384 px playback width and inspected both phone frames at full resolution. Offline Chrome loaded both posters, played each film and reached the end after a seek.
- 两支片均已完整解码。每支 660 帧，1920 × 1080、30 fps、H.264 yuv420p、faststart。音轨为 22 秒双声道 48 kHz AAC，响度 −19.8 LUFS，真峰值 −6.3 dBFS。循环 GIF 为 640 × 360，共 154 帧。
- 初版排版转场的字词短暂重叠，改用扫线分隔前后版式。已在 384 像素播放宽度抽查两种字幕，按原分辨率核对片尾手机画面。离线 Chrome 成功加载两版封面、播放视频并在跳转后播到结尾。
