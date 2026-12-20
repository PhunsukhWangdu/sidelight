# Primer

Primer 把零散材料和草稿写成一篇有条理的文章，让新手也能读懂复杂概念。

[看 30 秒使用演示](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film) · [安装](#安装) · [English](README.md)

在 AI 助手中选用 Primer，贴上这次要用的笔记、聊天摘录或草稿，再说清楚文章写给谁。

> 请把这些材料写成一篇给新手看的文章。先说清核心问题，再一步步解释原因和做法。

[![Primer · 从零散材料到一篇新手也能读懂的文章](../../docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film)

Primer 会找出核心问题、合并重复的观点，按读者理解问题的顺序，把前因后果写成一篇完整的文章。

## 安装

[去 GitHub 给 Sidelight 加星](https://github.com/PhunsukhWangdu/sidelight)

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

新开对话，输入 `$write-primer`，贴上你的材料，说明写给谁、希望读者看完能理解什么。如果有必须保留的原话或暂时没法确认的细节，也一并标出来。

Primer 默认交付文章和必要的出处。哪一段读不顺，可以指出具体的位置，请它回到原材料重新讲清楚。

[查看写作规则](../../skills/write-primer/SKILL.md) · [使用方法](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#use)

公开预览，尚未进行真人试读，暂未选择许可证。离线浏览请打开 `docs/primer/zh-CN.html`。
