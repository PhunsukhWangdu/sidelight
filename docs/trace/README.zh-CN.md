# Trace · 看清结果从哪一步开始不同

**两个人同时点赞，为什么点赞数可能只从 10 变成 11？** 在 Codex 里问一个技术问题，Trace 可以给你一张原理图、一段讲解视频，或一份能暂停、回看、改条件的演示。

[亲手试试两次点赞](https://phunsukhwangdu.github.io/sidelight/trace/likes-zh.html) · [25 秒无声短片](https://phunsukhwangdu.github.io/sidelight/trace/likes-zh.mp4) · [可编辑 SVG](likes-zh.svg) · [安装](#安装) · [English](README.md)

[![两人分别读到 10，各自加一后都写回 11。第二次写入覆盖了第一次的结果。](likes-zh.png)](https://phunsukhwangdu.github.io/sidelight/trace/likes-zh.html)

这里假设写入会替换整个数字。先停在第二次写入前。小乙知道小甲刚写了 11 吗？[查看计算过程](../../examples/trace/likes.cjs)或[修改示例数据](likes-zh.json)。图、动画和短片都由技能内置的渲染器生成。

## 安装

准备好 Codex 和 Node.js 18 或更新版，推荐用近期的长期支持版。[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在 `sidelight-main` 文件夹内打开终端。已有最新版仓库时，在仓库根目录执行即可。

```sh
node bin/skill.cjs install trace-concept
```

在这台电脑上**新开一个 Codex 对话**，任选一句发送。无需安装其他 Sidelight 技能。

```text
$trace-concept 两个人同时点赞，为什么可能只多一个赞？做一个能离线打开的演示，第二次写入前停下来，让我猜结果。
```

```text
$trace-concept 用一张图告诉我为什么有了缓存，有时能省掉一次数据库查询。写清什么情况下可以继续用之前的价格。
```

```text
$trace-concept 拍一段带字幕的短片。任务比处理速度来得快，队伍会怎么变长？第 5 秒加一个人，再放一次给我看。
```

看不懂就说“把第 3 步放慢，保留其他镜头”。Codex 负责核对原理、计算例子和选择画法。内置渲染器能把算好的路径、向量和两组条件画出来。其他题目需要另画图或编写动画。渲染器本身不会推理、自动配音或模拟任意系统。对外分享前要核对示例条件。

## 不调用模型，先测一次出图

在仓库根目录运行，输出目录要用新名字。默认生成 SVG 和离线网页，无需额外安装 npm 包。

```sh
node skills/trace-concept/scripts/render.cjs skills/trace-concept/samples/basis.zh.json --out trace-demo
```

打开 `trace-demo/trace.html`，看同一个向量换了坐标基底后，为什么终点没动，表示它的数字却变了。还可打开 `trace.svg` 查看关键画面、`trace.txt` 查看逐步文字说明。网页和 JSON 会包含讲解所用的数据，分享前请检查。

## 需要 PNG 或视频时

在同一目录安装下面的可选渲染组件。生成 MP4 还需要能从终端调用 FFmpeg（带 libx264）和 FFprobe。中文显示为方块时，请先检查中文字体。

```sh
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node skills/trace-concept/scripts/render.cjs docs/trace/likes-zh.json --out trace-film --formats html,svg,png,mp4
```

上面的命令会生成带文字讲解的无声视频和 VTT 字幕。有与步骤时长匹配、可合法使用的录音时，追加 `--voice narration.wav` 即可合成有声视频。[制作与排错指南](../../skills/trace-concept/references/authoring.zh-CN.md) · [更多图例](../../examples/trace/engine/README.md)。

如果想自动朗读，仓库里还有[本地中英文配音工具](../../examples/trace/film/README.zh-CN.md#给其他课件配音)。需要 Python 3.12，首次下载约 350 MB 模型。每一步都会按实际语音长度调整时间。请试听数字和术语。

## 听一堂完整短课

[动手改一次读取](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html) · [中文讲解](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-zh.mp4) · [English](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-en.mp4) · [中文字幕](media/lesson-zh.vtt) · [制作源码](../../examples/trace/film/)

这个定制实验来自 [UC Davis 的课堂算例](https://nob.cs.ucdavis.edu/classes/ecs150-2008-02/handouts/memory/mm-belady.html)。第 11 步先停一下，找找第 5 页在哪一排。换个规则再放一次。这里数的是缺页次数，不能直接推断机器快慢。两种语言的旁白均在本地合成。

## 检查、卸载与更新

在仓库根目录用 `node bin/skill.cjs status trace-concept` 检查，用 `node bin/skill.cjs uninstall trace-concept` 卸载。默认安装在 `~/.codex/skills`，设置过 `CODEX_HOME` 则以它为准。安装器遇到已有副本会停止。卸载会将这次安装的副本移入 `sidelight-installs` 备份，保留导出作品和个人指令。更新时先卸载托管副本，再从新版仓库安装，新开对话即可。

[哪一步没看懂？](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose) 欢迎写下主题、期望效果和步骤编号。请勿在公开反馈里附私人素材。

[传播素材与试读问题](../../examples/trace/launch.md)
