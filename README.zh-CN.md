![Sidelight · 侧光](assets/header.svg)

[English](README.md)　·　[看完整案例](examples/queue.md)　·　[提交反馈](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

我装了上百个技能，真正碰到问题时，却经常一个名字都想不起来。

所以我做了 **Skill Radar**。刚开始排查故障时，你需要找到复现方法。等你说“我知道怎么复现了”，接下来更有用的可能是补一个回归测试。它只在这样的转折点提醒一句。

Sidelight 在英文里有“侧光”的意思。光线换个角度，原本容易漏掉的东西就看得见了。

| 什么时候用 | 选哪个 | 会得到什么 |
| --- | --- | --- |
| 技能装了很多，想不起现在用哪个 | [Skill Radar](skills/skill-radar/SKILL.md) | 根据当前任务推荐一个可用技能，告诉你为什么值得用。 |
| 两种写法看着都对，担心改错业务规则 | [Paired Cases](skills/paired-cases/SKILL.md) | 只改变一个条件，用两个例子测出差别。 |
| 自己跑得通，别人照文档做却卡住 | [First Run Review](skills/first-run-review/SKILL.md) | 找出第一处阻碍，给出能直接替换的文字和验证方法。 |

## 先试一道题

任务只要所有依赖都已完成，就可以进入就绪状态。现在把判断改成“依赖列表为空”。测一个没依赖的任务，两种写法都会通过。

<details>
<summary>怎样只改一个条件，就让问题露出来？</summary>

保留一个依赖 A，只改变 A 是否完成。

| 输入 | 按原规则 | 按新写法 |
| --- | --- | --- |
| A 还没完成 | 等待 | 等待 |
| A 已经完成 | 就绪 | 等待 |

第二行能抓住问题。任务依然有依赖，只是它已经完成了。[再试试没有空闲工位的情况](examples/queue.md)。

</details>

## 在 Codex 中体验

先查看[技能源码](skills)。想只试一个，在 Codex 中输入下面这句话。

```text
$skill-installer 请安装 https://github.com/PhunsukhWangdu/sidelight/tree/main/skills/paired-cases
```

想一次体验三个，可以改用这一句。

```text
$skill-installer 请从 PhunsukhWangdu/sidelight 安装 skills/skill-radar、skills/paired-cases 和 skills/first-run-review。已有同名技能就跳过。
```

装好后新开一个对话，选一句试试。

```text
$paired-cases 满 100 元包邮，代码写成超过 100 元包邮。给我两个只差一分钱的例子。
```

```text
$skill-radar 开启本对话技能提醒。任务进入新阶段时，如果有特别合适的技能就提醒一句，不要替我运行它。
```

```text
$first-run-review 假设第一次拿到这个项目，只读检查 README。指出我会在哪一步卡住，并写出修订后的那一段。
```

只想问一次，可以直接问“我现在适合用哪个技能？”说“暂停技能提醒”就结束本对话的提醒。公开版只看当前对话可见的技能，没有后台监听、文件扫描或独立日志，也不会自动修改你的全局偏好。**推荐过一个技能，不代表已经运行过它。**

## 帮我改进

这是公开预览版，暂未选择许可证。三个技能都由文字指令组成，实际效果取决于工具和可见的技能清单。

如果它在不该提醒的时候打断了你，或者你找到了一个能难住它的案例，欢迎[留下反馈](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)。给一个脱敏的小例子就好，别贴私人代码或完整对话。
