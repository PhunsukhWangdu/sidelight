# Primer

Primer 把零散材料和草稿写成一篇有条理的文章，让新手也能读懂复杂概念。

[看 30 秒使用演示](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film) · [模拟原稿](articles/meeting-draft.zh-CN.md) · [完整成稿](articles/meeting.zh-CN.md) · [安装](#安装) · [English](README.md)

在 AI 助手中选用 Primer，贴上这次要用的笔记、聊天摘录或草稿，再说清楚文章写给谁。

> 请把这些材料写成一篇给新手看的文章。先说清核心问题，再一步步解释原因和做法。

[![Primer · 从零散材料到一篇新手也能读懂的文章](../../docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film)

Primer 会找出核心问题、合并重复的观点，按读者理解问题的顺序，把前因后果写成一篇完整的文章。

## 安装

[查看改写示例](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#read) · [去 GitHub 给 Sidelight 加星](https://github.com/PhunsukhWangdu/sidelight)

[技能目录](../../skills/write-primer)包含 SKILL.md 和参考文件。其他工具如果支持导入 SKILL.md 技能目录，请按工具说明加载完整文件夹。其他客户端尚未实测。

### Codex 安装方法 · 已验证

想在各个项目里使用，[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main`。已有最新仓库副本时，直接在根目录操作。用 Node.js 18 或更高版本运行一次。

```sh
node bin/skill.cjs install write-primer
```

它会把 Primer 加入当前 Codex 用户的技能目录。在同一目录用 `node bin/skill.cjs status write-primer` 查看安装状态，用 `node bin/skill.cjs uninstall write-primer` 移除。

<details>
<summary>只想给一个项目安装？</summary>

跳过上面的命令。从 Sidelight 根目录运行 `node examples/primer/tools/install.cjs "/absolute/path/to/project"`，将路径替换成已有项目的绝对路径。它只复制[四个文件](../../skills/write-primer)到该项目的 `.agents/skills/write-primer/`，遇到已有目录会停下。移出这一个目录即可卸载，更新前请保留自己的修改。

</details>

在目标项目**新开一个 Codex 对话**。下面是一份可选试稿，包含完整的虚构原稿，整段复制即可。

```text
$write-primer 把这篇草稿写给第一次用 AI 整理会议纪要的同事，让他知道发出去之前该检查什么。

AI 会议纪要的语义保真性核验

生成式摘要可能在压缩过程中丢失前置条件，改变原话的承诺程度。发布前应核对关键结论与原始发言的一致性。

例如，会上有人说“如果周四测试通过，周五可以让两个客户试用”，AI 纪要写成了“周五上线”。会上没人拍板。

复核时应关注日期、适用范围和决策状态，并标记待确认事项。
```

看看新同事能否读懂周五试用还只是个提议，能否说出下次发纪要前要核对什么。每次生成的措辞可能不同。

自备材料模板 · 请提供两份材料并注明要保留的段落。

```text
$write-primer 根据下面两份材料写一篇带条件的建议，解释证据冲突，保留第三段原话。先给普通读者版，再给工程师版。〔粘贴材料〕
```

默认给成稿和必要出处。可以接着说“这一段没懂，换个例子”。[方法与边界](../../skills/write-primer/references/methods.md)按需读取。请在发布前复核关键事实和限定。

更多样稿 · [技术概念改写](articles/read.zh-CN.md) · [改稿说明](articles/notes.zh-CN.md) · [公交车上的平均数](articles/bus.zh-CN.md)

## 做了哪些验证

[六类输入、失败初稿与修订复测](tests/runs.zh-CN.md)　·　[安装和媒体复现](tests/verification.md)　·　[五人试读计划](field/plan.zh-CN.md)

已做作者自检和独立模型模拟评审。真人试读 **0/5**，尚未邀请。试读计划只用于找出具体卡点。可离线打开仓库内的 `docs/primer/zh-CN.html`。作者为 [PhunsukhWangdu](https://github.com/PhunsukhWangdu)，公开预览，暂未选择许可证。
