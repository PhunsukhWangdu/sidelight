# Sketch

**这一大段，到底要我决定什么？** 用 `$answer-map` 看一句结论和一张编号图。哪里有问题，直接指着编号改。

**[技能源码](../../skills/answer-map) · [安装指南](#安装)** · [在线改图](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/radar) · [English](README.md) · [21 秒中文演示](https://github.com/PhunsukhWangdu/sidelight/raw/refs/heads/main/examples/sketch/media/sketch.zh-CN.mp4)

## 关掉 Radar，会不会把一百多个技能占的上下文也省掉？

<details>
<summary>看原回答和两组测量口径</summary>

一次本机 Codex CLI 调试输入列了 120 个技能，名称和路径行合计约 2,734 tokens，其中 Radar 自己那行约 19 tokens。这里只统计清单，未把各个技能的正文算进去。

另一次隔离对照里有 113 个技能，打开和关闭自动提醒时清单逐字相同。打开提醒多约 207 tokens，包含规则包装。两次观测都用 o200k_base 估算新对话输入长度。样本不同，不能混算，也不能据此推算固定账单。

</details>

**关掉提醒后，技能清单仍然在。**

![①载入清单后，②按是否开启提醒分流。③开启会多载入规则，④关闭仍保留清单。⑤想缩减清单要另查可用技能设置。](previews/radar.before.png)

<details>
<summary>纠正⑤　“我的目的只是这回别打扰我，不是省上下文。”</summary>

![①到④不变。⑤改为在当前对话说「暂停技能提醒」。](previews/radar.after.png)

⑤ 的操作建议改为在当前对话说“暂停技能提醒”，清单仍在的结论没变。

</details>

<details>
<summary>只展开③　多出来的部分是怎么测的？</summary>

③ 在固定 **113 个技能**的隔离对照里，打开提醒比关闭多约 **207 tokens**，含规则包装。两边清单逐字相同。这是对新对话输入的估算。

</details>

[打开中文演示](https://phunsukhwangdu.github.io/sidelight/sketch/#zh-CN/radar)，也可在本地打开仓库里的 [index.html](index.html)。点任一节点查依据，点“纠正⑤”切换建议，也可以撤回。两个案例均为预设交互，图由本地脚本渲染。页面不连接模型，也不改设置。

## 安装

想在各个项目里使用，[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main`。已有最新仓库副本时，直接在根目录操作。用 Node.js 18 或更高版本运行一次。

```sh
node bin/skill.cjs install answer-map
```

它会将 Sketch 加入当前 Codex 用户的技能目录，保留已有提醒规则。在同一目录用 `node bin/skill.cjs status answer-map` 查看安装状态，用 `node bin/skill.cjs uninstall answer-map` 移除。

<details>
<summary>只想给一个项目安装？</summary>

跳过上面的命令。从 Sidelight 根目录运行 `node examples/sketch/install.cjs "/目标项目路径"`，把路径换成已有项目。安装器确认四个文件都在，只把 [answer-map](../../skills/answer-map) 放进项目里的 `.agents/skills/`，遇到同名目录就停止。卸载时确认个人改动已保存，再把这个目录移出项目技能目录。

</details>

在目标项目**新开 Codex 对话**，依次发送下面三条消息。

```text
$answer-map 200 次导出中有 2 次失败。只有失败率超过 1% 才暂停，否则扩大试用。能扩大吗？用③标出判断。
③ 等于 1% 也要暂停。其他步骤保留，改图后告诉我结论变没变。
只展开③，给原文依据。
```

2 ÷ 200 刚好是 1%。原规则允许扩大，改成“达到或超过”后应暂停。这个虚构案例演示了修改中间条件的影响。

## 日常用法

| 想做什么 | 可以这样说 |
| --- | --- |
| 压缩上一条回答 | `$answer-map 刚才那一大段看不懂。说人话，画给我看。` |
| 直接问新问题 | `$answer-map 收到两条扣款通知，日志有重试。哪些环节还没证实？` |
| 对照两种方案 | `$answer-map 这两个方案并排看，哪条硬条件还没确认？` |
| 控制输出 | “只要图”或“展开②” |
| 本次对话持续使用 | “以后这个对话先给结论，复杂时再配图。” |
| 停止 | “退出简图模式。” |

简单问题可能只有一句回答。默认只处理当前对话、选中文字或明确给出的材料。支持 Mermaid 的宿主可以直接显示图，其他环境可以用本地 HTML 和 PNG，纯文本也能看箭头和分支。可选渲染器处理单链、一次二分支与汇合、并排对照。多层判断可回退为缩进文本。

图能帮助定位判断，仍需核对原文里的单位、例外和否定词。十秒看懂是设计目标，尚无真人计时结果。

[换一道午餐题](../checks/README.zh-CN.md#one-minute) · [测试记录](tests/README.md) · [技能指令](../../skills/answer-map/SKILL.md) · [只提交脱敏反馈](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

作者 [PhunsukhWangdu](https://github.com/PhunsukhWangdu) · [给 Sidelight 加星](https://github.com/PhunsukhWangdu/sidelight) · 公开预览，暂未选择许可证。
