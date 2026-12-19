# Weave · 查漏实测 / Verification

[成稿](../../examples/weave/article.md) · [English article](../../examples/weave/article.en.md) · [核对表](../../examples/weave/coverage.md) · [Tests](../../test/weave.test.cjs)

## 刻意漏掉一句

在临时主题中按顺序导入 A–F。重复导入 D 返回 `S004 duplicate`。保存[初稿](../../examples/weave/history/001/article.md)后，另一个进程通过主题和索引续接，再追加 G。修订只替换第二节末段，把一个计费疑问改成测量边界。中英文初稿均保留。下列输出取自本地测试。

```text
6 sources · 16 points · 0 issues
7 sources · 18 points · 1 issue
K012 missing passage: 关掉提醒，目录还在吗？ → 实际计费还取决于缓存和客户端。
Restored: 7 sources · 18 points · 0 issues
Unextracted caveat: 6 sources · 15 points · 0 issues
```

**第二行是主动删句后的结果。** 保留 K012，删除正文中的计费限定，保存失败，上一版仍完整。恢复原句后通过。已保存的知识点整条消失也会触发检查。

**最后一行是另一项反例。** 从第一次拆解就漏掉 K012，同时正文也没写这句。E 仍被另外三条知识点引用，机械检查就通过了。逐句看 E 才能发现缺掉的条件。原意相同的改写也可能触发逐字检查。数字归属、结论真假、语义完整性都要另行判断。

### 原文与成稿逐项核对

| 材料 | 核对结果 |
| --- | --- |
| A、F | 开篇问题与关掉提醒的追问分别处理。F 合并到清单对照，不增加观测次数。 |
| B、C | 后台监听和另一模型保留为猜测。新对话规则、任务判断和推荐不执行限定于这套 Codex 配置。 |
| D | 清单长度是 120 个技能、约 2,734 tokens。另一次对照是相同的 113 个技能、清单相同、约 207 tokens 增量含规则包装。两次均为分词估算。 |
| E | 计费取决于缓存和客户端，关闭后可手动问，开关影响新对话，单次请求不会打开整段提醒。 |
| G | 207 只比较新对话输入长度。没有推断逐轮账单。 |

反查正文时，开头的重复扣款情境、书架比喻和结尾的对照建议属于写作示例。实测数字来自随附笔记，本轮没有重新测量 token 或费用。中英文页面使用固定样例，删句检查匹配指定文本，影片中的指针和修复为动画示意。实际技能产出 Markdown，不会为私人主题自动搭建网站。

### 可重跑的检查

在本地副本或预览包根目录执行以下命令。带有故意失败情形的测试会捕获预期错误。

```sh
node skills/weave-notes/scripts/weave.cjs verify examples/weave/history/001
node skills/weave-notes/scripts/weave.cjs verify examples/weave
node --test test/install-weave.test.cjs test/weave.test.cjs
```

在完整 Sidelight 仓库并且 Codex CLI 支持 `debug prompt-input` 时，还可以执行下列命令。安装、开关和卸载都在临时配置中进行。

```sh
RADAR_TEST_CODEX=1 WEAVE_TEST_CODEX=1 npm test
```

本机 Node.js 24.11.0、Codex CLI 0.179.0-alpha.5.1，完整测试 34 项通过，0 跳过。另用独立的离线草稿案例试写两轮，手改首句保留，自动同步仍列为待确认。Chrome 从本地文件打开中英两页，检查 320、390、768、1366 像素宽度，含文章与原文、弹窗、删句与恢复、安装文案和视频播放。复制测试拦截剪贴板调用，未改系统剪贴板。手机宽度为模拟视口。[视频核验](../../tools/weave-video/README.md)

## What the checks show

The first six notes produced 16 points. Importing D again reused S004. A new process reopened the topic, appended G and replaced one paragraph. The revised map contains 18 points. Deleting the sentence “实际计费还取决于缓存和客户端。” while keeping K012 caused the save to fail. Restoring it passed. Dropping an existing point, inventing a quotation, moving an anchor to the wrong section and overwriting a stale draft also failed as intended.

The last line of the output above is a separate control. Omitting the caveat from **both** the first map and the article left 15 points and no mechanical errors. E was still cited elsewhere. Comparing each clause of E to the map revealed the omission. A faithful paraphrase can also break a literal match. The script cannot prove accuracy or completeness.

The [English map](../../examples/weave/coverage.en.md) was reviewed separately. A and F are questions, B is conjecture, C describes one setup, D contains two different samples, E supplies four limits and G confines the 207-token difference to initial input. The double charge, library analogy and suggested experiment illustrate the explanation. The measurements came from the supplied notes. No charges or token counts were independently measured here. The pages use a fixed example. The films simulate interactions. Private topics produce local Markdown by default.

Use the commands above from the checkout or extracted preview. The final npm command requires the full Sidelight repository and a Codex CLI with `debug prompt-input`. All 34 tests passed with no skips in that configuration. A separate two-draft exercise preserved a hand-edited opening and kept a claim about automatic sync unresolved. Both local pages were checked in Chrome at four viewport widths from 320 to 1366 pixels, including source dialogs, the omission exercise, copy actions with a simulated clipboard, and video playback. These were simulated mobile sizes. [Film checks](../../tools/weave-video/README.md)
