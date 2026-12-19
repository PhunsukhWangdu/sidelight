# Weave · 从笔记到文章

[读中文成稿](../../examples/weave/article.md) · [打开交互案例](https://phunsukhwangdu.github.io/sidelight/weave/zh-CN.html) · [安装](#安装) · [English](README.md)

**打开提醒，多了约 207 tokens。每轮都要多付这笔钱吗？** 记录里只比较了新对话的输入长度。实际计费还取决于缓存和客户端。

这句话背后有三段笔记。D 给出数字，G 说明测量范围，E 补足计费条件。打开本地的 `docs/weave/zh-CN.html`，点文章里的 **207 tokens**，再去「试试查漏」删掉计费限定句，检查并找回它。页面可以直接双击打开，无需启动服务器。

[初稿](../../examples/weave/history/001/article.md) · [修订稿](../../examples/weave/article.md) · [来源索引](../../examples/weave/sources.md) · [知识点核对表](../../examples/weave/coverage.md) · [待确认](../../examples/weave/questions.md) · [修改说明](../../examples/weave/changes.md)

## 安装

[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) 并解压，或使用本地仓库。在包含 `bin` 和 `skills` 的根目录，用 Node.js 18 或更高版本运行以下命令。

```sh
node bin/install-weave.cjs
```

[安装器](../../bin/install-weave.cjs)只把 [Weave](../../skills/weave-notes/SKILL.md) 放进 `$CODEX_HOME/skills/weave-notes`，默认使用 `~/.codex`。同名技能已存在时会停止，不改提醒规则，不需要安装 Radar。想移除时，先核对安装时打印的路径，再把该技能目录移到技能搜索路径以外。主题文件会保留。

**新开一个 Codex 对话**，复制下面一句。

```text
$weave-notes 新建主题「提醒的开销」，收下这条问题，先别写文章。关掉提醒，技能列表还在吗？
```

在另一个对话里可以继续尝试以下请求。

- **追加**　`$weave-notes 继续「提醒的开销」。补一条本机观察，固定 113 个技能时，开关前后清单逐字相同。先只收下。`
- **写作**　`$weave-notes 把「提醒的开销」写给第一次用 Codex 的同事。先讲清单是什么，再说这次观察能说明什么，列出缺少的证据。`
- **修订**　`$weave-notes 继续「提醒的开销」。补充限定，这次没比较实际账单。只改相关段落，保留我改过的开头，列出新增、纠正和仍待确认的点。`

## 文件和边界

Codex 负责提炼、写作和语义核对。无第三方依赖的 [Node 脚本](../../skills/weave-notes/scripts/weave.cjs) 管理编号、重复导入、版本和逐字核对。只交给它你愿意让当前 Codex 环境处理的内容。脚本无需联网，模型处理仍遵循你的 Codex 数据设置。技能不会遍历其他聊天、常驻监听或自动上传。

主题默认在 `~/.weave-notes/<主题代号>/`。需要指定目录时，给运行脚本的环境设置绝对路径 `WEAVE_HOME`，选项目和技能目录外的私人位置。公开样例单独放在 `examples/weave/`。不要把个人主题放进仓库或发布包。

| 文件 | 用途 |
| --- | --- |
| `topic.md`、`sources.md` | 续接时先看读者、进度、来源编号和开头，再按需读原文。 |
| `sources.jsonl` | 按导入顺序只追加。来源、类型和原文都相同时复用编号。S004 对应第 4 行。 |
| `article.md`、`draft/`、`history/` | 正文可手改。修订在草稿中进行，保留旧版。发现手改会生成差异稿，过期草稿无法直接覆盖。 |
| `points.jsonl`、`coverage.md` | 每条知识点记录原文片段和去向。换了说法也可能触发提醒，先核实语义再更新摘句。 |
| `questions.md`、`changes.md` | 缺什么证据、怎么补、改了什么。无法读取的材料可直接补贴原文。 |

## 本地验证

以下命令只读随附样例，或在临时目录中测试。测试无需调用模型。

```sh
node skills/weave-notes/scripts/weave.cjs verify examples/weave
node --test test/install-weave.test.cjs test/weave.test.cjs
```

[真实查漏结果与已知边界](verification.md) · [底层命令和格式](../../skills/weave-notes/references/workflow.md)

[中文视频](../../assets/weave/weave.zh-CN.mp4) · [英文视频](../../assets/weave/weave.mp4) · [循环预览](../../assets/weave/weave.gif) · [制作与音画核验](../../tools/weave-video/README.md)

公开预览，尚未选择许可证。
