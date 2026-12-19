# Trace 图解与视频生成指南

[English](authoring.md)

在 Codex 里，直接用 `$trace-concept` 加上想弄懂的问题。查资料、推演过程、选择画法都由 Codex 完成。下面介绍怎样手工检查或修改结果。随技能提供的绘制脚本只读取已算好的数据，不包含大模型、语音服务或特定领域的模拟器。

## 第一次使用

使用 Node.js 18 或更高版本。进入 Trace 的 `SKILL.md` 所在目录。每次导出都要选一个还不存在的目录，也可以传入绝对路径。

```sh
node scripts/render.cjs samples/basis.zh.json --check
node scripts/render.cjs samples/basis.zh.json --out demo
```

直接打开 `demo/trace.html`。点“播放”，在“向右一步能走三格”的地方猜一下坐标会怎样变化，再点“揭晓”。可以拖动进度条或用左右方向键逐步查看。开启系统的减少动态效果选项可以跳过过渡动画。

同一目录中还有可编辑的关键帧 `trace.svg`、可再次生成作品的 `trace.json`，以及附时间和依据的文字版 `trace.txt`。交互页和源文件都包含全部步骤、条件和说明。分享前清理私密资料。打开成品无需启动服务器或联网。

再试一次 `node scripts/render.cjs samples/cache.json --out shop`。打开英文示例，在第八步切换“Keep the copy”和“Expire the copy”。同一只杯子的价格没变。只改变第二次查询前缓存是否过期，数据库读取次数就从一次变成了两次。回到开头时，会保留你选的条件。

## 导出图片或视频

用 `--formats` 选择格式，多项用英文逗号分隔，可选 `html,svg,png,mp4`。每次都附源文件和文字稿。加上 `--alternate` 可以让交互页先展示第二个条件，图、视频和文字稿也按这个条件导出。若想换一张关键帧，修改 JSON 中的 `poster`。

导出 PNG 和 MP4 需要额外工具。下面的 npm 命令会下载依赖到当前工作目录下的 `.trace-tools`，无需全局安装。运行绘制命令时请使用同一个工作目录。

```sh
npm install --no-save --prefix .trace-tools @resvg/resvg-js@2.6.2
node scripts/render.cjs samples/basis.zh.json --formats svg,png --out coordinates
```

导出视频还需要能直接运行 `ffmpeg` 和 `ffprobe`，FFmpeg 要支持 libx264。成片为 1280 × 720，每秒 24 帧。画面内有文字讲解，另附 `trace.vtt` 字幕。默认**没有声音**。添加旁白时，先对照 `trace.txt` 中的时间安排录制已获授权的 WAV，再加上 `--voice narration.wav`。时长与步骤总时长相差不能超过 0.25 秒。还要自己试听，确认每句话和对应画面在同一时刻出现。

```sh
node scripts/render.cjs samples/basis.zh.json --formats html,svg,png,mp4 --out lesson
node scripts/render.cjs samples/cache.json --alternate --formats mp4 --out expired
```

脚本使用本机字体。确保有支持中文的字体，例如思源黑体或 Noto Sans CJK SC。也可以把本地字体文件路径写入环境变量 `TRACE_FONTS`，多个路径按系统的搜索路径分隔符分开。检查成片有没有缺字。缺少字体、编码器或绘图依赖时，可以先交付 HTML 或 SVG。

## 编写新例子

要展示一次请求经过哪些环节，可参考[缓存示例](../samples/cache.json)。要画几何关系，可参考[坐标示例](../samples/basis.zh.json)。先根据模型或可靠记录算出每一步。脚本能检查格式、估算文字是否放得下，推理本身需要单独验证。

| 字段 | 填写方法 |
| --- | --- |
| `lang`、`title`、`note`、`sources` | 界面语言选 `en` 或 `zh-CN`。标题用一个短问题。补一句假设和适用范围，列出参考来源或准确的计算规则。正文需单独翻译。 |
| `objects` | 一到三个不同的对象名称。顺序固定，第一个位置始终对应第一个对象。 |
| `view` 和 `stations` | 选择 `route` 时按从左到右的顺序填入两到四个站点名称。选择 `vectors` 时省略站点。 |
| `steps` 和 `poster` | 按顺序列出 1 到 45 个完整状态。静态图用一步即可。`poster` 填要导出的步骤编号。 |
| 每一步 | 填写不重复的 `id`、短标题 `label`、单行讲解 `caption`、1 到 30 的整数秒数 `seconds` 和位置 `positions`。加上 `pause: true` 后，交互页会停下来让读者预测下一步。视频按设定的时长停留。 |
| 路线图的位置 | 每个对象对应一个站点编号，从零开始。`[0, 2]` 表示第一个对象在首站，第二个对象在第三站。可在 `state` 里为每个站点写一个短状态。虚线标出刚才的移动方向。 |
| 向量图的位置 | 每个箭头用 `[起点横坐标, 起点纵坐标, 终点横坐标, 终点纵坐标]` 表示。数值介于 −4 和 4，最多一位小数。坐标按背景网格计算，向上为正。 |
| 可选 `comparison` | `labels` 填两个条件名称，`steps` 填第二组完整过程。两组的步骤编号和顺序要一致。切换条件时保留当前步数，显示另一组预先算好的结果。 |

改完先运行 `--check`。文字放不下就缩短标签或拆分步骤。检查向量有没有重叠，箭头有没有指错对象。位置变化用约 0.7 秒演示，文字标记的是变化后的状态。过渡画面不能当作真实测量的数据。

不适合这两种画法时，保留已核实的状态，另画原创图。比如网络拓扑可以用 SVG 的分组和有方向的连线来画。两个请求争用库存时，给每个请求各画一行，只在真正写入时更新库存。需要精确时间就按时间戳绘制。交付前打开实际产物，查看首尾、关键变化和等待预测的位置。
