# Primer

Primer 把零散材料和草稿写成一篇扎实、顺畅的深度科普文章，让同行和认真想弄懂的读者一口气读完。

[看 30 秒使用演示](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film) · [安装](#安装) · [English](README.md)

在 AI 助手中选用 Primer，贴上这次要用的笔记、聊天摘录或草稿，再说清楚文章写给谁。

> 请把这些材料写成一篇给会用这个工具、但没学过背后原理的同事看的文章。讲清它为什么这样设计，换个条件后怎么选。

[![Primer · 从零散材料到一篇新手也能读懂的文章](../../docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film)

Primer 会找出核心问题、合并重复的观点，按读者理解问题的顺序，把前因后果、机制证据和取舍边界写成一篇完整的文章。

## 安装

[去 GitHub 给 Sidelight 加星](https://github.com/PhunsukhWangdu/sidelight)

Primer 的技能名是 `write-primer`。本目录包含[写作规则](SKILL.md)和[参考文件](references/)。其他工具如果支持导入 SKILL.md 技能目录，请按工具说明加载完整文件夹。其他客户端尚未实测。

### Codex 安装方法 · 已验证

想在各个项目里使用，[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main`。已有最新仓库副本时，直接在根目录操作。用 Node.js 18 或更高版本运行一次。

```sh
node bin/skill.cjs install write-primer
```

它会把 Primer 加入当前 Codex 用户的技能目录。在同一目录用 `node bin/skill.cjs status write-primer` 查看安装状态，用 `node bin/skill.cjs uninstall write-primer` 移除。

<details>
<summary>只想给一个项目安装？</summary>

跳过上面的命令。从 Sidelight 根目录运行 `node tools/primer/install.cjs "/absolute/path/to/project"`，将路径替换成已有项目的绝对路径。它只复制技能入口、界面配置、已登记的写作方法和审稿文件到该项目的 `.agents/skills/write-primer/`，遇到已有目录会停下。移出这一个目录即可卸载，更新前请保留自己的修改。

</details>

新开对话，输入 `$write-primer`，贴上你的材料，说明写给谁、希望读者看完能理解什么。如果有必须保留的原话或暂时没法确认的细节，也一并标出来。

Primer 默认交付文章和必要的出处。哪一段读不顺，可以指出具体的位置，请它回到原材料重新讲清楚。

## 模块化参考文件（v2.1）

Primer v2.1 采用模块化参考架构：

| 参考文件 | 用途 |
|---------|------|
| [common.md](references/common.md) | 通用方法：叙事主线、素材保真、自然过渡、术语与类比用法 |
| [ai-tech.md](references/ai-tech.md) | AI 与工程技术科普方法 |
| [finance.md](references/finance.md) | 金融与投资科普方法 |
| [review.md](references/review.md) | 交稿前三关自检清单 |

工作流会为每篇文章加载 `common.md`，根据领域加载对应的专业方法（`ai-tech.md` 或 `finance.md`），交稿前执行 `review.md` 自检清单。

### 可选的本地作者风格

如需保留个人写作偏好，可在技能同目录下创建 `author.local.md` 文件。该文件在为用户本人写作时加载，替他人代笔时跳过。**个人风格文件请勿提交到版本控制。**

[查看写作规则](SKILL.md) · [使用方法](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#use)

公开预览，尚未进行真人试读，内容暂未选择许可证。离线浏览请打开 `docs/primer/zh-CN.html`。
