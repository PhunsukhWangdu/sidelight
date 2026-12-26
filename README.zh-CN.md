![Sidelight · AI skills](assets/header.svg)

Sidelight 收录了可单独安装的 AI 技能，帮你找到合适的技能、梳理决策、讲解原理、写作排版和检查发布前的问题。

[双语体验馆](https://phunsukhwangdu.github.io/sidelight/zh-CN.html) · [English](README.md) · [同一个例子，不同工具怎么用](examples/checks/README.zh-CN.md#one-minute) · [反馈问题](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

| 技能 | 主要功能 | 安装 |
| --- | --- | --- |
| **[Skill Radar](https://phunsukhwangdu.github.io/sidelight/radar/zh-CN.html)** | 根据当前任务，提醒你一个已安装且用得上的技能，用一句话说明理由。普通小改动保持安静。 | [`skill-radar`](#安装一次) |
| **[Sketch](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/rollout)** | 把冗长的 AI 回答浓缩成一句建议和一张带编号的决策图。想改哪一步，直接说编号。 | [`answer-map`](examples/sketch/README.zh-CN.md#安装) |
| **[Trace](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html)** | 把复杂的技术原理拆成几个步骤，生成讲解图、短视频或能暂停回放的互动演示。 | [`trace-concept`](docs/trace/README.zh-CN.md#安装) |
| **[Weave](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html)** | 按主题整理你主动保存的笔记和聊天片段，写成一篇能逐条核对来源的文章。 | [`weave-notes`](docs/weave/README.zh-CN.md#安装) |
| **[Primer](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)** | 把零散材料和草稿写成一篇有条理的文章，让新手也能读懂复杂概念。 | [`write-primer`](skills/write-primer/README.zh-CN.md#安装) |
| **[Plain](skills/plain-edit/SKILL.md)** | 润色中文原稿，删去套话和机械句式，保留事实和作者的口吻。 | [`plain-edit`](#只安装你需要的技能) |
| **[Folio](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html)** | 在难懂的段落配图，保留原文措辞，生成适合手机和 GitHub 阅读的无外链图文稿。 | [`layout-article`](docs/folio/README.zh-CN.md#安装) |

## 另外两个轻量检查工具

- [Paired Cases](examples/checks/README.zh-CN.md#paired-cases) · 只改一个条件，用两个例子检查规则写对没有。
- [First Run Review](examples/checks/README.zh-CN.md#first-run-review) · 按新手路线走一遍，找出第一处会卡住的步骤。

## 只安装你需要的技能

以下命令用于 Codex。使用其他工具前，请先确认对应技能的要求。

**Skill Radar** 请用[专用安装命令](#安装一次)。其他技能请先准备 Git 和近期的 Node.js 长期支持版。以在所有 Codex 项目里使用 Trace 为例，在没有 `sidelight` 子目录的位置运行。

```sh
git clone --depth 1 https://github.com/PhunsukhWangdu/sidelight.git
cd sidelight
node bin/skill.cjs install trace-concept
```

已有最新版仓库时，只需在根目录运行最后一行。表内除 Radar 外的技能都可这样安装，把 `trace-concept` 换成表格最后一列中的名字。**新开 Codex 对话**，在名字前加 `$` 即可使用。

```text
$trace-concept 两人同时点赞，为什么 10 个赞可能只变成 11 个？给我一张图和一个离线回放。
```

你会拿到一张图和一个 HTML 演示。[先看成品](https://phunsukhwangdu.github.io/sidelight/trace/likes-zh.html)。在仓库里用 `node bin/skill.cjs list` 查所有名字，用 `node bin/skill.cjs status trace-concept` 检查，或用 `node bin/skill.cjs uninstall trace-concept` 卸载。

默认安装到 `~/.codex/skills`，设置过 `CODEX_HOME` 则以它为准。已有副本会保留，卸载时托管副本移入 `sidelight-installs` 备份。只有 **Skill Radar** 使用下方专用管理方式并写入全局提醒。Folio 会通过 npm 下载指定版本的依赖，Trace 导出视频需[额外组件](docs/trace/README.zh-CN.md)。

## Skill Radar

Skill Radar 根据当前任务，提醒你一个已安装且用得上的技能，用一句话说明理由。普通小改动保持安静。

[了解 Skill Radar](https://phunsukhwangdu.github.io/sidelight/radar/zh-CN.html) · [安装](#安装一次) · [关闭、恢复和卸载](#关闭恢复和卸载)

[![Skill Radar · 复现问题时提醒，改名时保持安静](assets/skill-radar.gif)](https://phunsukhwangdu.github.io/sidelight/radar/zh-CN.html)

*两个项目的加载结果来自 Codex 实测。对话是已安装 $tdd 时的示例。*

## Sketch

Sketch 把冗长的 AI 回答浓缩成一句建议和一张带编号的决策图。想改哪一步，直接说编号。

[了解 Sketch](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/rollout) · [安装](examples/sketch/README.zh-CN.md#安装)

[![Sketch · 改动一个条件，查看决策变化](examples/sketch/media/sketch.gif)](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/rollout)

## Trace

Trace 把复杂的技术原理拆成几个步骤，生成讲解图、短视频或能暂停回放的互动演示。

[了解 Trace](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html) · [安装](docs/trace/README.zh-CN.md#安装) · [English video](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-en.mp4) · [中文视频](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-zh.mp4)

[![Trace · 对比两种内存配置的逐步回放](docs/trace/media/trace.gif)](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html)

## Weave

Weave 按主题整理你主动保存的笔记和聊天片段，写成一篇能逐条核对来源的文章。

[了解 Weave](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html) · [安装](docs/weave/README.zh-CN.md#安装)

[![Weave · 对照笔记核对成稿](assets/weave/weave.gif)](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html)

<details>
<summary>试一句提示词</summary>

```text
$weave-notes 请根据下面三条笔记，给第一次带娃去湖边的家长写一段出行建议。南门离地铁站最近。南门到湖边要下三段台阶。走东门多花五分钟，一路都是平路。
```

笔记默认保存在 `~/.weave-notes/`。安装器只添加 Weave，保留已有技能和提醒规则。

</details>

<details>
<summary>完整案例 · 把七段笔记写成一篇关于 Codex 技能提醒的新手指南</summary>

[读成稿](examples/weave/article.md)　·　[看每句话的依据](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html#example)　·　[24 秒中文视频](assets/weave/weave.zh-CN.mp4)
</details>

## Primer

Primer 把零散材料和草稿写成一篇有条理的文章，让新手也能读懂复杂概念。

[了解 Primer](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html) · [看 30 秒使用演示](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film) · [安装](skills/write-primer/README.zh-CN.md#安装)

[![Primer · 从零散材料到一篇新手也能读懂的文章](docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film)

## Folio

Folio 在难懂的段落配图，保留原文措辞，生成适合手机和 GitHub 阅读的无外链图文稿。有三个及以上二级标题时自动添加纯文字目录。压缩包中另存原稿。

[了解 Folio](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html) · [安装](docs/folio/README.zh-CN.md#安装) · [对比排版](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html#compare)

[![Folio · 把成稿排成带插图的手机版文章](docs/folio/media/folio.gif)](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html)

## 安装一次

为所有 Codex 项目开启 **Skill Radar** 提醒。

需要 Node.js 18 以上版本（含 18）、npm 和 Git。在任意目录执行下面这条命令。[安装器](bin/skill-radar.cjs)没有额外的运行时依赖。

```sh
npx github:PhunsukhWangdu/sidelight install
```

**在任意项目里新开一个 Codex 对话**，只要共用同一个 Codex 配置目录，就能加载提醒规则，不用每次开场都点名。项目指令、当前可用的技能和模型判断都会影响提醒时机。推荐本身不会执行其他技能。

想马上试一试，可以直接问下面这句。

```text
$skill-radar 已经能稳定复现双击支付生成两笔订单的问题。下一步用哪个现有技能最合适？
```

## 关闭、恢复和卸载

| 命令 | 作用 |
| --- | --- |
| `npx github:PhunsukhWangdu/sidelight status` | 查看全局提醒状态、配置位置和技能归属。 |
| `npx github:PhunsukhWangdu/sidelight off` | 全局关闭自动提醒，仍能手动问 `$skill-radar`。 |
| `npx github:PhunsukhWangdu/sidelight on` | 恢复全局提醒。 |
| `npx github:PhunsukhWangdu/sidelight uninstall` | 移除托管的规则、状态和安装器创建且未经修改的技能文件。 |

全局变更对**新对话**生效。只想让当前对话安静下来，直接说“暂停技能提醒”，需要时再说“恢复技能提醒”。

<details>
<summary>安装器改动哪些文件？</summary>

安装器使用 `$CODEX_HOME`，默认是 `~/.codex`。它在全局 `AGENTS.md` 中追加一段带标记的规则。如果存在非空的 `AGENTS.override.md`，则使用优先级更高的这个文件。需要时，它会把技能安装到 `skills/skill-radar/`，用 `skill-radar.json` 记录自己管理的内容。项目文件保持不变。另一台设备或另一套 Codex 配置需要单独安装。

Radar 只使用当前 Codex 对话已有的信息，不添加后台进程，不翻其他对话，不记录提示词，也不收集遥测数据。运行 npx 可能会访问 GitHub 和 npm。在已下载的仓库根目录，可以直接运行 `node bin/skill-radar.cjs off` 等命令。

如果标记内的规则被修改，安装器会停下来让你核对。请把个人偏好写在标记之外。状态为 `SHADOWED` 时，说明优先读取的全局文件变了。卸载再安装，就能使用当前生效的文件。
</details>

<details>
<summary>之前已经安装过 v0.1 或自定义版怎么办？</summary>

用 `skills add` 或 Skill Installer 只装了技能的用户，可以直接运行上面的安装命令开启全局提醒。已有的个人技能和 `~/.agents/skills` 下的共享技能会保留。若项目内另有重复副本，可以用原安装工具清理。

如果全局文件中已存在旧版提醒规则，请先检查并备份 `<!-- skill-radar:start -->` 和 `<!-- skill-radar:end -->` 之间的内容。确定要**替换这段规则**时，再运行 `npx github:PhunsukhWangdu/sidelight install --adopt`。卸载会移除新规则，旧规则不会自动恢复。
</details>

<details>
<summary>如何验证跨项目生效？</summary>

在仓库根目录运行 `npm test`。如果 Codex CLI 支持 `codex debug prompt-input`，还可以在 macOS 或 Linux 的终端运行完整测试。

```sh
RADAR_TEST_CODEX=1 node --test test/lifecycle.test.cjs
```

集成测试会在两个临时项目里依次检查安装、关闭、恢复和卸载后，Codex 实际加载了哪些规则和技能。测试不会调用模型，具体提醒措辞会随对话变化。
</details>

公开预览，暂未选择全仓库许可证，改编自 pstack 的内容保留原作的 MIT 许可声明。欢迎[用脱敏小例子反馈问题](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)。
