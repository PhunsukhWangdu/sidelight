![Sidelight · 侧光](assets/header.svg)

## Skill Radar

**技能装了很多，想用时却记不起名字？** 当任务进入新阶段，Skill Radar 会从当前对话能看到的技能中，挑一个最有帮助的提醒你。普通小改动就不打扰。

[English](README.md)　·　[查看技能指令](skills/skill-radar/SKILL.md)　·　[反馈体验](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

> **示例** · 假设这个对话里有测试驱动开发技能
>
> **你**　“找到了。连续点两次支付，每次都能复现重复下单。”
>
> **Radar**　“这时可以用 `$tdd` 先写一个双击只生成一笔订单的测试，再改支付逻辑。”
>
> **你**　“把测试名改得更清楚一点。”
>
> *继续改名，不再提示技能。*

Radar 只推荐。要使用某个技能，仍然可以直接点名。

## 先试一次

**已经装过其他技能？** 先读[技能指令](skills/skill-radar/SKILL.md)，再在项目根目录运行下面这条命令，只给当前项目的 Codex 装 Skill Radar。

```sh
npx skills add PhunsukhWangdu/sidelight --skill skill-radar -a codex
```

<details>
<summary>更习惯直接在 Codex 里安装？</summary>

如果有 Skill Installer，也可以在对话里输入下面这句。它默认装到个人技能目录，两种方法选一种即可。

```text
$skill-installer 请安装 https://github.com/PhunsukhWangdu/sidelight/tree/main/skills/skill-radar
```
</details>

在这个项目里新开一个 Codex 对话，选一种模式。

**只问一次**　把示例替换成你自己的任务。

```text
$skill-radar 结账时重复下单的问题现在能稳定复现了。下一步最值得用哪个已安装的技能？只推荐一个并说明原因。
```

**本次对话持续提醒**

```text
$skill-radar 开启本对话的技能提醒。只在任务进入新阶段，且有明确帮助时，顺带推荐一个技能。小改动时保持安静。
```

说“暂停技能提醒”即可关闭。公开版不改全局设置，新对话需要重新开启。它不在后台监听、不扫描磁盘、不另存日志，只根据当前对话可用的技能做判断。主动提问时，如果没有特别匹配的技能，会给出普通的下一步建议。

### 还没有其他技能？

可以再装同仓库的 [Paired Cases](skills/paired-cases/SKILL.md)，随后新开一个对话。

```sh
npx skills add PhunsukhWangdu/sidelight --skill paired-cases -a codex
```

```text
$skill-radar 满 100 元包邮，代码却写成超过 100 元包邮。用哪个技能能设计两个只差一分钱的购物车，测出两种规则的区别？
```

如果两个技能都可见，预期会推荐 `$paired-cases`。想看测试例子，再点名 `$paired-cases`，让它对比 100.00 元和 100.01 元。

## Sidelight 的其他技能

| 技能 | 用法 |
| --- | --- |
| [Paired Cases](skills/paired-cases/SKILL.md) | 只改变一个条件，用两个例子测出规则的差别。[完整案例](examples/queue.md) |
| [First Run Review](skills/first-run-review/SKILL.md) | 从新用户的角度，找出文档里第一处会让人卡住的地方。 |

公开预览版，暂未选择许可证。效果取决于所用工具和对话能看到的技能。安装用的命令行工具有单独的[统计设置](https://skills.sh/docs/cli#telemetry)。

欢迎[留下反馈](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)，说说哪次提醒有用、哪次漏掉了、哪次打扰了你。请只提供脱敏的小例子，不要贴私人代码或完整聊天记录。
