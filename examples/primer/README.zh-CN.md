# Primer

Primer 把复杂概念或专业稿件写成新手也能看懂的文章，用熟悉的例子讲清原理，再用新问题检验理解。

**在 Codex 里试试** · 附上草稿，说清楚你想写给谁看。

> `$write-primer` 把这段讲幂等性的草稿写成科普文章，读者会用邮箱，没写过代码。

[看原稿和成稿对照](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html) · [读独立成稿](articles/read.zh-CN.md) · [安装](#安装) · [English](README.md)

[![从公式到邮件按钮，再换音量题。合成示例。](../../docs/primer/media/primer.zh-CN.gif)](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html)

## 看一次实际改稿

[合成原稿](articles/before.zh-CN.md)说，电梯按钮的灯亮了，第二次请求肯定就被吞掉了。可盯着那盏灯，怎么知道里面执行了几次？

[成稿](articles/read.zh-CN.md)让两次点击都生效。蓝点只消失一次，同事的手机却响了两声。这时再问“可以再点吗”，就得先说清楚你在意哪些后果。

[编辑说明与事实来源](articles/notes.zh-CN.md)　·　[只看问题](field/questions.zh-CN.md)　·　[参考答案与回改位置](tests/key.zh-CN.md)　·　[午餐预订，哪一分钟会出错？](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.zh-CN.html)　·　[公交车上的平均数](articles/bus.zh-CN.md)

## 安装

[查看改写示例](https://phunsukhwangdu.github.io/sidelight/primer/zh-CN.html) · [去 GitHub 给 Sidelight 加星](https://github.com/PhunsukhWangdu/sidelight)

想在各个项目里使用，[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main`。已有最新仓库副本时，直接在根目录操作。用 Node.js 18 或更高版本运行一次。

```sh
node bin/skill.cjs install write-primer
```

它会把 Primer 加入当前 Codex 用户的技能目录。在同一目录用 `node bin/skill.cjs status write-primer` 查看安装状态，用 `node bin/skill.cjs uninstall write-primer` 移除。

<details>
<summary>只想给一个项目安装？</summary>

跳过上面的命令。从 Sidelight 根目录运行 `node examples/primer/tools/install.cjs "/absolute/path/to/project"`，将路径替换成已有项目的绝对路径。它只复制[四个文件](../../skills/write-primer)到该项目的 `.agents/skills/write-primer/`，遇到已有目录会停下。移出这一个目录即可卸载，更新前请保留自己的修改。

</details>

在目标项目**新开一个 Codex 对话**，每次发送一条。

```text
$write-primer 两班公交车分别坐了 10 人和 30 人，大家从起点坐到终点。为什么平均每班坐了 20 人，而每位乘客报告的车上人数（含自己）平均却是 25？写给小学生，再换道题让他们试一试。
```

看文章有没有说清楚，按车次算只有两票，按乘客算却有四十票。试着追问“要是两班都坐了 20 人呢？”

```text
$write-primer 根据下面两份材料写一篇带条件的建议，解释证据冲突，保留第三段原话。先给普通读者版，再给工程师版。〔粘贴材料〕
```

默认给成稿和必要出处。可以接着说“这一段没懂，换个例子”。[方法与边界](../../skills/write-primer/references/methods.md)按需读取。请在发布前复核关键事实和限定。

## 做了哪些验证

[六类输入、失败初稿与修订复测](tests/runs.zh-CN.md)　·　[安装和媒体复现](tests/verification.md)　·　[五人试读计划](field/plan.zh-CN.md)

已做作者自检和独立模型模拟评审。真人试读 **0/5**，尚未邀请。试读计划只用于找出具体卡点。可离线打开仓库内的 `docs/primer/zh-CN.html`。作者为 [PhunsukhWangdu](https://github.com/PhunsukhWangdu)，公开预览，暂未选择许可证。
