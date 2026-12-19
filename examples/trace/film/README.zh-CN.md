# 哪一排刚刚换走了第 5 页？

[English](README.md) · [交互实验](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html) · [中文讲解](../../../docs/trace/media/lesson-zh.mp4) · [中文字幕](../../../docs/trace/media/lesson-zh.vtt) · [中文预告](../../../docs/trace/media/teaser-zh.mp4)

把中文讲解停在 **00:57**。两排都缺了 9 次页。最后一次要读第 5 页，哪排得再加载一次？先猜，再继续播放。

这一目录保存示例影片专用的分镜、配音稿和渲染脚本。平时用 Trace 讲解其他问题，无须安装这里的配音模型。

## 验算

克隆仓库后，在根目录执行下面的命令。准备好 Node.js 18 以上、FFmpeg 和 FFprobe 即可，无须安装其他包。

```sh
node examples/trace/film/check.cjs
```

影片按照队列顺序移动卡片，测试独立记录每页的进入时间或最近一次使用时间。它会逐步核对两种规则、两种容量下的页码和缺页次数，还会检查四支影片能否解码，字幕与讲稿是否一致，以及海报和动图能否识别。

算例取自 [加州大学戴维斯分校讲义](https://nob.cs.ucdavis.edu/classes/ecs150-2008-02/handouts/memory/mm-belady.html)，把 d、c、b、a、e 对应改为 1 到 5。相关研究见 [Belady 等人的论文](https://research.ibm.com/publications/an-anomaly-in-space-time-characteristics-of-certain-programs-running-in-a-paging-machine)。

两排都从空开始，首次加载也算缺页。方块按换出顺序排列。缺页次数不能直接推断运行时间。

| 规则 | 3 格 | 4 格 |
| --- | ---: | ---: |
| 最早放进去的页先换走（FIFO） | 9 次 | 10 次 |
| 最久没用的页先换走（LRU） | 10 次 | 8 次 |

先来先出时，第 11 步读完 4，上排留下 `5 3 4`，下排留下 `1 2 3 4`。最后读 5，只有下排需要重新加载。把最后的 5 改成 1，再预测一次。

## 重做影片

[完整重建命令](README.md#rebuild-the-films)会把依赖、约 350 MB 的语音模型和影片保存在临时目录。首次准备需要联网。生成旁白在本机完成。

1. [script.json](script.json) 保存读取顺序、标题和中英文旁白。竖线标注字幕切换点。
2. [voice.py](voice.py) 按句合成语音，用实际时长安排分镜。修改个别句子后可以复用其余片段。
3. [motion.cjs](motion.cjs) 计算队列和缺页次数，绘制每一页的移动。
4. [render.cjs](render.cjs) 合成提示音、字幕、影片、海报和动图。

发布版使用 macOS 自带的显示字体。Linux 建议先准备 Noto Sans CJK SC 等中文字体。更换模型、字体或平台后，请复查读音、字幕、画面和片长。修改请求序列后还应同步修改讲稿和测试中的预期结果。

影片使用原创绘图和合成提示音。英文与普通话旁白分别使用 [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) 的 3 号和 50 号预设音色，通过 [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 在本机生成。模型权重许可与训练来源见[模型说明](https://huggingface.co/hexgrad/Kokoro-82M#creative-commons-attribution)。仓库不包含模型、音色权重、字体文件或第三方影片。

## 给其他课件配音

可选工具 [narrate.py](narrate.py) 在本机逐步朗读普通 Trace 课件的字幕。某一句读不完时，它会自动延长这一步。原文件保持不变，新目录里会生成校准过时长的 `lesson.json` 和 `voice.wav`。这些文件可能包含私人内容。

先按[环境准备命令](README.md#rebuild-the-films)执行到解压模型的 `tar` 那一行。在同一终端、仓库根目录下继续执行以下命令。把第二行换成自己的课件路径即可使用自己的内容。生成 MP4 还需准备 [FFmpeg、FFprobe 和中文字体](../../../skills/trace-concept/references/authoring.zh-CN.md)。

```sh
skill=skills/trace-concept
input="$skill/samples/basis.zh.json"
"$py" "$film/narrate.py" "$work/$bundle" "$input" "$work/spoken"
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node "$skill/scripts/render.cjs" "$work/spoken/lesson.json" --voice "$work/spoken/voice.wav" --formats mp4 --out "$work/movie"
printf '影片路径 %s/movie/trace.mp4\n' "$work"
```

支持英文和普通话，可处理 0 到 99 的简单整数。请试听术语、人名、单位和符号。词典里查不到的词需要手动指定读法。给 Python 命令加上 `--spoken wording.json`，按步骤 ID 填写整句口语稿，例如 `{"count":"先向右走三步，再向上走两步。坐标就是三，二。"}`。口语稿只改变读音，请确保它与字幕含义一致。若要导出另一种条件，在 Python 和 Node 命令中都加上 `--alternate`，并换用新的输出目录。
