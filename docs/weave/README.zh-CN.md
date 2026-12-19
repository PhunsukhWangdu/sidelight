# Weave · 把零散笔记写成一篇文章

**Weave 是 Codex 里的写作助手。** 你可以今天贴一段聊天记录，明天补一条亲身经历。等你想写了，告诉它文章要给谁看，它就把同一主题下的材料整理成文。

在同一台电脑上新开对话，说出主题名就能接着写。后来发现哪一句说错了，也可以只改那一段，保留你手写的开头。

[看笔记和成稿对照](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html#start) · [安装](#安装) · [English](README.md)

## 三条笔记，怎么写成一份游园攻略？

假设你想给第一次带孩子去湖边的家长写几句建议。这周你陆续记了三件事。

- **周一**　朋友说，南门离地铁站最近。
- **周三**　我推着婴儿车走了一趟，从南门去湖边要下三段台阶。
- **周五**　试了东门，去湖边一路都是平路，比走南门多花了五分钟。

你对 Weave 说：“帮我写给推婴儿车的家长看。”它可以这样写。

> **推婴儿车去湖边，走哪个门？**
>
> 建议走东门。南门虽然离地铁站最近，但去湖边要下三段台阶。走东门多花五分钟，好在一路都是平路。

第二天，你补了一句：“我一个人走只多花五分钟，推车要多花十分钟。帮我改一下，前面不用动。”

Weave 只需要改最后一句。

> 推车走东门要多花十分钟，好在一路都是平路。

## 安装

需要 Codex 和 Node.js 18 或更高版本。[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main` 文件夹，运行下面的命令。已有仓库副本时，在仓库根目录运行即可。

```sh
node bin/skill.cjs install weave-notes
```

**新开一个 Codex 对话**，复制这句话就能试。

```text
$weave-notes 请根据下面三条笔记，给第一次带娃去湖边的家长写一段出行建议。南门离地铁站最近。南门到湖边要下三段台阶。走东门多花五分钟，一路都是平路。
```

## 分几天写，怎么接着上次的进度？

每次都用同一个主题名。比如你可以分三次说。

**先存下来**

```text
$weave-notes 新建主题「湖边游园攻略」。朋友说南门离地铁站最近。先记下来，别写文章。
```

**改天补材料**

```text
$weave-notes 继续「湖边游园攻略」。我去过了，南门到湖边要下三段台阶。东门绕一点，多走五分钟，但一路都是平路。
```

**准备写了**

```text
$weave-notes 把「湖边游园攻略」写给第一次带娃去的家长。先说推婴儿车走哪个门，再解释为什么。没确认的事单独列给我。
```

## 写完后，怎么知道有没有漏掉什么？

Weave 会把原始笔记和文章分开保存，另外列一张表，方便你查每个说法来自哪条笔记、写进了哪一段。材料里互相矛盾、暂时说不准的地方，会列出来等你核实。

[看一个完整例子](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html#example)。这次要把七段关于 Codex 技能提醒的笔记写成一篇新手指南。点网页里标黄的句子，可以看它参考了哪些笔记。你也可以试着删掉一句话，再看检查时会发现什么。网页用的是固定示例，日常使用时拿到的是可以自己编辑的 Markdown 文件。

[看初稿](../../examples/weave/history/001/article.md) · [读修订稿](../../examples/weave/article.md) · [看原始笔记](../../examples/weave/sources.md) · [逐条核对](../../examples/weave/coverage.md) · [还有哪些疑问](../../examples/weave/questions.md) · [改了什么](../../examples/weave/changes.md)

## 笔记存在哪儿？

你的笔记和文章默认保存在这台电脑的 `~/.weave-notes/`，每个主题一个文件夹。Weave 只处理你明确交给它的材料，不会去翻其他聊天。它的本地脚本不联网，交给 Codex 的内容仍按你的 Codex 数据设置处理。

<details>
<summary>查看文件清单、安装位置和移除方法</summary>

[统一安装器](../../bin/skill.cjs)只添加 [Weave](../../skills/weave-notes/SKILL.md)，不会改动已有的技能和全局规则。发现同名目录时会停止。默认安装位置是 `~/.codex/skills/weave-notes`，设置过 `CODEX_HOME` 时会使用该目录下的 `skills/weave-notes`。运行 `node bin/skill.cjs status weave-notes` 查看安装状态，或用 `node bin/skill.cjs uninstall weave-notes` 移除。笔记会保留。旧版若用 `node bin/install-weave.cjs` 安装，移出当时显示的技能文件夹即可。

可用 `WEAVE_HOME` 指定一个私人目录的绝对路径。把它放在代码仓库和技能目录之外。

| 文件 | 用途 |
| --- | --- |
| `topic.md`、`sources.md` | 记录文章写给谁、写到哪儿了，以及有哪些笔记。 |
| `sources.jsonl` | 原始材料按导入顺序追加。同一来源、同一类型、完全相同的内容只记一次。 |
| `article.md`、`draft/`、`history/` | 正文、修改中的草稿和历史版本。手改内容有冲突时，先保留两种写法供你比较。 |
| `points.jsonl`、`coverage.md` | 对照原始笔记和文章，检查有没有遗漏。 |
| `questions.md`、`changes.md` | 待确认的问题和本次修改说明。 |

</details>

## 本地验证

脚本能检查已经记下的要点有没有从文中消失。如果一开始就没提取出某个要点，还得对照原文才能发现。下面的命令用随附示例和临时目录测试，无需调用模型。

```sh
node skills/weave-notes/scripts/weave.cjs verify examples/weave
node --test test/install-weave.test.cjs test/weave.test.cjs
```

[真实查漏结果与已知边界](verification.md) · [底层命令和格式](../../skills/weave-notes/references/workflow.md)

[中文视频](../../assets/weave/weave.zh-CN.mp4) · [英文视频](../../assets/weave/weave.mp4) · [循环预览](../../assets/weave/weave.gif) · [制作与音画核验](../../tools/weave-video/README.md)

公开预览，尚未选择许可证。
