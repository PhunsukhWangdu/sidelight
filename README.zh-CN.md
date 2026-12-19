![Sidelight · Codex skills](assets/header.svg)

**按你想解决的问题选一个 Codex 技能。每个都能单独用。**

[双语体验馆](https://phunsukhwangdu.github.io/sidelight/zh-CN.html) · [English](README.md) · [同一个例子，不同工具怎么用](examples/checks/README.zh-CN.md#one-minute) · [反馈问题](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

| 要解决的问题 | 先看例子 | 拿到什么 | 安装 |
| --- | --- | --- | --- |
| 技能装了一堆，想不起该用哪个。 | **[Skill Radar](https://phunsukhwangdu.github.io/sidelight/assets/skill-radar.zh-CN.mp4)** | 任务变化时，提醒一句哪个技能有用。 | [`skill-radar`](#安装一次) |
| AI 回答太长，到底怎么选？ | **[Sketch](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/rollout)** | 一句结论加一张可纠正的判断图。 | [`answer-map`](examples/sketch/README.zh-CN.md#安装) |
| 一个原理想了半天还是没懂。 | **[Trace](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html)** | 生成讲解图、动画或逐步演示。 | [`trace-concept`](docs/trace/README.zh-CN.md#安装) |
| 资料散在几天的笔记和对话里。 | **[Weave](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html)** | 分次收集笔记，整理成可追溯的初稿。 | [`weave-notes`](docs/weave/README.zh-CN.md#安装) |
| 文章写得太专业，新手看不懂。 | **[Primer](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)** | 从生活例子讲起，用新问题检验理解。 | [`write-primer`](examples/primer/README.zh-CN.md#安装) |
| 稿子写完了，想排版和配图。 | **[Folio](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html)** | 给成稿排版，把图放在最需要的段落。 | [`layout-article`](docs/folio/README.zh-CN.md#安装) |

## 只安装你需要的技能

准备 Git 和近期的 Node.js 长期支持版。以在所有 Codex 项目里使用 Trace 为例，在没有 `sidelight` 子目录的位置运行。

```sh
git clone --depth 1 https://github.com/PhunsukhWangdu/sidelight.git
cd sidelight
node bin/skill.cjs install trace-concept
```

已有最新版仓库时，只需在根目录运行最后一行。换工具时把 `trace-concept` 换成表格最后一列中的名字。**新开 Codex 对话**，在名字前加 `$` 即可使用。

```text
$trace-concept 两人同时点赞，为什么 10 个赞可能只变成 11 个？给我一张图和一个离线回放。
```

你会拿到一张图和一个 HTML 演示。[先看成品](https://phunsukhwangdu.github.io/sidelight/trace/likes-zh.html)。在仓库里用 `node bin/skill.cjs list` 查所有名字，用 `node bin/skill.cjs status trace-concept` 检查，或用 `node bin/skill.cjs uninstall trace-concept` 卸载。

默认安装到 `~/.codex/skills`，设置过 `CODEX_HOME` 则以它为准。已有副本会保留，卸载时托管副本移入 `sidelight-installs` 备份。只有 **Skill Radar** 使用下方专用管理方式并写入全局提醒。Folio 会通过 npm 下载指定版本的依赖，Trace 导出视频需[额外组件](docs/trace/README.zh-CN.md)。

## Skill Radar

**装了很多技能，轮到要用却想不起名字？** 给 Codex 装一次，换项目也能用。任务进入新阶段时，Radar 会从当前对话里可用的技能中挑一个，用一句话说清楚为什么现在值得用。普通小改动就保持安静。

[English](README.md)　·　[下载 15 秒中文演示](https://github.com/PhunsukhWangdu/sidelight/raw/refs/heads/main/assets/skill-radar.zh-CN.mp4)　·　[阅读技能指令](skills/skill-radar/SKILL.md)　·　[反馈体验](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

> **你**　“连点两次支付，就会生成两笔订单。每次都能复现。”
>
> **Radar**　“用 `$tdd` 先写个测试，验证双击只能生成一笔订单，再改支付逻辑。”
>
> **你**　“把这个测试的名字改清楚。”
>
> *继续改名，不再提醒。*

视频中两个项目的加载结果来自 Codex 实测。对话是示例，假设当前已安装 `$tdd`。

## 安装一次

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

## Trace

**为什么多给一格内存，可能反而多缺一次页？** 最后一次读取前停下来猜结果，再切换规则验证。用 `$trace-concept` 把你想学的原理做成图、动画或可回放的演示。

[动手改一次读取](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html) · [安装 Trace](docs/trace/README.zh-CN.md#安装) · [English film](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-en.mp4) · [中文讲解](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-zh.mp4)

[![Trace · FIFO · 3 vs 4](docs/trace/media/trace.gif)](https://phunsukhwangdu.github.io/sidelight/trace/zh-CN.html)

## Weave

**把几天里陆续记下的材料写成一篇文章。** 今天在 Codex 里贴一段聊天，明天再补一条亲身经历。等想写了，告诉 Weave 文章要给谁看。换个对话，报上主题名还能接着写，也可以只改其中一段。

[看三条笔记怎么写成游园攻略](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html#start)　·　[安装 Weave](docs/weave/README.zh-CN.md#安装)　·　[使用指南](docs/weave/README.zh-CN.md)

安装后，新开一个 Codex 对话试试。

```text
$weave-notes 请根据下面三条笔记，给第一次带娃去湖边的家长写一段出行建议。南门离地铁站最近。南门到湖边要下三段台阶。走东门多花五分钟，一路都是平路。
```

笔记默认保存在 `~/.weave-notes/`。安装器只添加 Weave，保留已有技能和提醒规则。

<details>
<summary>完整案例 · 把七段笔记写成一篇关于 Codex 技能提醒的新手指南</summary>

[读成稿](examples/weave/article.md)　·　[看每句话的依据](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html#example)　·　[24 秒中文视频](assets/weave/weave.zh-CN.mp4)
</details>

## Sketch

**这一大段，到底要我决定什么？** 用 `$answer-map` 看一句结论和一张编号图。把③的“超过 1%”改成“达到 1%”，看看为什么“扩大试用”变成了“暂停”。

[改一下③](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/rollout)　·　[看 Radar 案例](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/radar)　·　[安装与用法](examples/sketch/README.zh-CN.md)　·　[21 秒中文视频](https://github.com/PhunsukhWangdu/sidelight/raw/refs/heads/main/examples/sketch/media/sketch.zh-CN.mp4)

## Primer

**收件箱卡住了。再点一下，未读的小蓝点会回来吗？** 用 `$write-primer` 把专业草稿写成给外行读的文章。读完一遍，换成调音量，你能自己判断第二下会发生什么吗？

[试试两个按钮](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)　·　[读成稿](examples/primer/articles/read.zh-CN.md)　·　[改写前后](examples/primer/articles/notes.zh-CN.md)　·　[安装 Primer](examples/primer/README.zh-CN.md#安装)

[![从合成定义到两次点击，再换一道音量题。](docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)

## Folio

**读到哪儿容易卡住，图就画在哪儿。** 把写好的稿子交给 `$layout-article`。切换同一篇文章的三个版本，原话都在。多一张图，就看清了第二次点击的区别。

[读成稿](https://phunsukhwangdu.github.io/sidelight/folio/read.zh-CN.html)　·　[前后对比](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html#compare)　·　[安装 Folio](docs/folio/README.zh-CN.md#安装)　·　[22 秒中文演示](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.zh-CN.mp4)

## 另外两个轻量检查工具

- [Paired Cases](examples/checks/README.zh-CN.md#paired-cases) · 只改一个条件，用两个例子检查规则写对没有。
- [First Run Review](examples/checks/README.zh-CN.md#first-run-review) · 按新手路线走一遍，找出第一处会卡住的步骤。

公开预览，暂未选择许可证。欢迎[用脱敏小例子反馈问题](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)。
