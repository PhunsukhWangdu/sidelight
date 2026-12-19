# Primer

**收件箱卡住了。要是第一下已经成功，再点一下，会把未读的小蓝点点回来吗？**

[点两个按钮试试](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)　·　[读独立成稿](articles/read.zh-CN.md)　·　[看 24 秒短片](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html#film)　·　[English](README.md)

[![从公式到邮件按钮，再换音量题。合成示例。](../../docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)

`$write-primer` 是一项能单独使用的 Codex 写作技能。给它一句困惑、一份专业草稿，或者一个要做的决定。读完一遍，换一道题，读者能自己判断吗？哪条条件一改，答案也要跟着变？

## 看一次实际改稿

[合成原稿](articles/before.zh-CN.md)说，电梯按钮的灯亮了，第二次请求肯定就被吞掉了。可盯着那盏灯，怎么知道里面执行了几次？

[成稿](articles/read.zh-CN.md)让两次点击都生效。蓝点只消失一次，同事的手机却响了两声。这时再问“可以再点吗”，就得先说清楚你在意哪些后果。

[编辑说明与事实来源](articles/notes.zh-CN.md)　·　[只看问题](field/questions.zh-CN.md)　·　[参考答案与回改位置](tests/key.zh-CN.md)　·　[另一篇，公交车上的平均数](articles/bus.zh-CN.md)

## 安装

[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) 并解压，或使用本地仓库。在根目录用 Node.js 18+ 运行下面的命令。把路径换成**已有项目的绝对路径**。

```sh
node examples/primer/tools/install.cjs "/absolute/path/to/project"
```

到目标项目里**新开一个 Codex 对话**。安装器只复制[技能目录](../../skills/write-primer)里的四个文件到该项目的 `.agents/skills/write-primer/`，遇到已有目录会停下。不改全局配置，无需其他技能或 npm 依赖。也可手动把技能目录复制到同一位置。移出这一个目录即可卸载，更新前请保留自己的修改。

```text
$write-primer 给没学过编程、会用手机的人写《为什么“设为已读”可以点两次，“切换已读”却不行？》。先让读者猜，再用音量题检验。另附出处、编辑说明和理解测试。
```

```text
$write-primer 根据下面两份材料写一篇带条件的建议，解释证据冲突，保留第三段原话。先给普通读者版，再给工程师版。〔粘贴材料〕
```

默认给成稿和必要出处。可以接着说“这一段没懂，换个例子”。[方法与边界](../../skills/write-primer/references/methods.md)按需读取。请在发布前复核关键事实和限定。

## 做了哪些验证

[六类输入、失败初稿与修订复测](tests/runs.zh-CN.md)　·　[安装和媒体复现](tests/verification.md)　·　[五人试读计划](field/plan.zh-CN.md)

已做作者自检和独立模型模拟评审。真人试读 **0/5**，尚未邀请。试读计划只用于找出具体卡点。可离线打开仓库内的 `docs/primer/zh-CN.html`。作者为 [PhunsukhWangdu](https://github.com/PhunsukhWangdu)，公开预览，暂未选择许可证。
