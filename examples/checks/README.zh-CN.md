# 发布前，先试两道小题

[English](README.md) · [返回 Sidelight](../../README.zh-CN.md)

**中午 12 点整下单，今天还能取餐吗？** 用 [Paired Cases](#paired-cases) 找出程序判断错的那一分钟。如果同事照着教程连例子都跑不起来，用 [First Run Review](#first-run-review) 找到第一处卡点。

两个技能可以单独用。准备好 Codex 和 Node.js 18 或更高版本。[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main` 文件夹。已有最新仓库副本时直接在根目录操作。

## Paired Cases

在终端安装一次，新对话都能用。

```sh
node bin/skill.cjs install paired-cases
```

新开一个 Codex 对话，粘贴这个虚构的订餐规则。

```text
$paired-cases 食堂规定，中午 12 点及以前下单能当天取餐。程序写成了“早于 12 点”。其余订单都要明天取。找两个只差一分钟的例子，其他条件相同，预测结果，先别改代码。
```

**看它有没有找到判断错的那一分钟。** 两次都在同一天，按同一块钟计时，食堂都有余量。

| 下单时间 | 食堂规定 | 程序写法 |
| --- | --- | --- |
| 11:59 | 今天取 | 今天取 |
| 12:00 | 今天取 | 明天取 |

如果只试 11:59 和 12:01，两种写法的结果就都对得上，偏偏漏掉了 12:00。想验证预测，在仓库根目录运行[随附示例](pickup.cjs)。

```sh
node examples/checks/pickup.cjs 11:59
node examples/checks/pickup.cjs 12:00
```

输出里的 `rule` 表示食堂规定，`shortcut` 表示程序写法，`today` 和 `tomorrow` 分别是今天和明天。换成自己的需求时，把规则原文和另一种理解一起贴上。如果规则没有明确 12 点整算哪天，先确认标准再判断对错。

[技能说明](../../skills/paired-cases/SKILL.md) · [换一道任务队列题](../queue.md#一个任务两个判断)

## First Run Review

在终端安装一次，新对话都能用。

```sh
node bin/skill.cjs install first-run-review
```

在 **Sidelight 仓库根目录**新开 Codex 对话。下面这份教程故意留了一处错误。

```text
$first-run-review 新手装好了 Node.js 18 或更高版本，从 Sidelight 根目录开始。教程说“先运行 cd examples/checks，再运行 node examples/checks/pickup.cjs 12:00”，应该能看到两种取餐结果。按顺序走一遍，指出最先卡住的地方和最小改法。别改文件。
```

**看它有没有发现路径重复了。** 切换目录后，第二条命令实际寻找的是 `examples/checks/examples/checks/pickup.cjs`。最小改法是省掉切换目录的步骤，直接在仓库根目录运行下面这一行。

```sh
node examples/checks/pickup.cjs 12:00
```

应看到 `12:00 · rule today · shortcut tomorrow`。换成自己的项目时，给它入门文档和新手应该看到的结果。报告会标明哪些步骤真正运行过，哪些只对照了说明和文件。

[技能说明](../../skills/first-run-review/SKILL.md)

<a id="one-minute"></a>

## 只差一分钟，换个技能试试

[动手切换取餐规则](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon-trace.zh-CN.html) · [读图文成稿](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.zh-CN.html) · [English article](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.html)

只改一句话，图里哪些地方应该变？这是用 Sketch 画出的两条判断路径。下单时间都是 12 点，看看第②步和选中的分支。

| 食堂规定 | 程序写法 |
| --- | --- |
| ![12:00 及以前，12 点整可以当天取。](sign.zh-CN.png) | ![早于 12:00，12 点整只能明天取。](app.zh-CN.png) |

点“揭晓”，再切换“12 点及以前”和“早于 12 点”。看看第二笔订单去哪儿了。[可运行的演示源码](walkthrough.cjs)用的是前面同一个取餐判断。

按你已经安装的技能任选一条就能试，每条都能单独用。

```text
$trace-concept 三份订单分别在 11:59、12:00、12:01 提交。中午 12 点及以前下单可以当天取餐，其他订单明天取。做个能暂停的演示，改成“早于 12 点”时让我看看哪一单变了。
```

```text
$answer-map 我 12 点整下单。中午 12 点及以前下单可以当天取餐，其他订单都要明天取。画出判断过程，再把第②步改成“早于 12 点”，给我两张图对照。
```

```text
$weave-notes 在“午餐预订”下分别记三条笔记。食堂写的是 12 点及以前。程序写的是早于 12 点。双方按同一块钟计时，只精确到分钟。解释两者何时不同，单独列出每句话的依据。
```

```text
$write-primer 用食堂中午 12 点的下单时间，给新收银员讲清“及以前”和“早于”。解释为什么试了 11:59 和 12:01 还会漏掉错误。最后出一道图书馆还书题让读者试试。
```

```text
$layout-article 保留以下原文。在规则出现差异的地方插一张对照图，给我手机阅读版。

今天能取餐吗？

食堂规定中午 12:00 及以前下单可以当天取餐，程序写的是早于 12:00。双方按同一块钟计时，其他订单都要明天取。

分别试试 11:59、12:00 和 12:01。哪一单会得到两种不同的答案？
```

**怎么验收？** 12 点整，只有食堂说当天取。文章应该保留两种规则和共用一块钟的前提，图里应该能对照三个时间。在仓库根目录运行 `node --test test/checks.test.cjs`，会逐分钟核对全天 1,440 个时刻，并重试修正后的教程。这些测试不对模型回答打分。

## 查看或移除

在仓库根目录运行 `node bin/skill.cjs status paired-cases` 查看，或用 `node bin/skill.cjs uninstall paired-cases` 移除。操作第二个技能时把名称换成 `first-run-review`。新开对话生效。这里的命令管理统一安装器放在 `$CODEX_HOME/skills` 下的副本，默认位置是 `~/.codex/skills`。这两个技能都不会开启自动提醒。
