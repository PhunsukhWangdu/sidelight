# Folio

Folio 在难懂的段落配图，保留原文措辞，生成适合手机和 GitHub 阅读的无外链图文稿。

[English](README.md) · [读图文成稿](https://phunsukhwangdu.github.io/sidelight/folio/read.zh-CN.html) · [切换同稿三个版本](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html#compare) · [下载中文样例 ZIP](https://phunsukhwangdu.github.io/sidelight/folio/samples/mail.zip)

[![看一篇原稿如何变成适合手机阅读的图文成稿，合成案例。](media/cover.zh-CN.png)](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html#demo)

[看 22 秒中文演示](https://phunsukhwangdu.github.io/sidelight/folio/zh-CN.html#demo) · [中文 MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.zh-CN.mp4) · [英文 MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.mp4) · [中文原稿](../../examples/folio/mail.md) · [GitHub 图文版](../../examples/folio/github/zh-CN/article.md)

## 安装

准备 Node.js 18.3 或更高版本和 npm。[下载 Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip)，解压后在终端进入 `sidelight-main`。已有最新仓库副本时，直接在根目录操作。安装一次，各个项目都能用。

```sh
node bin/skill.cjs install layout-article
```

[统一安装器](../../bin/skill.cjs)调用 [Folio 安装脚本](../../bin/install-folio.cjs)，通过 npm 下载版本锁定的排版工具，禁用 npm 安装脚本。技能安装到 `$CODEX_HOME/skills`（默认 `~/.codex/skills`），遇到已有副本就停止。全局指令保持原样，不依赖其他技能。

在同一目录用 `node bin/skill.cjs status layout-article` 查看，用 `node bin/skill.cjs uninstall layout-article` 移除统一安装器添加的副本。此前若直接运行 `node bin/install-folio.cjs` 安装，保留个人修改后把原副本移出技能目录即可。

新开一个 Codex 对话，复制下面这句话，再粘贴正文或附上纯文本、Markdown 文件。

```text
$layout-article 帮我排好这篇文章。读到哪里需要一张图才好懂，你自己判断、把图做出来，放到对应位置。保留原文和我的表达。给我一版能直接在手机上看的成稿。
```

## 只给 JSON 也能出图

`draw` 提供 **14 个模板、7 套主题**。让 AI 按文意选模板，只输出 JSON 配置。Folio 在本地排版、换行，为每张图导出可编辑的 SVG 和 1260 像素宽的 PNG。

下图展示[新增的八个模板](../../examples/folio/patterns.json)。上排依次是并行分工（`lanes`）、前缀复用（`prefix`）、反馈循环（`cycle`）和任务说明（`brief`）。下排依次是依赖追踪（`trace`）、检查分支（`gate`）、规则对照（`matrix`）和时间线（`timeline`）。

![八张样图分为两排，每排从左到右依次使用四套新主题 metro、terminal、field、studio。](media/patterns.png)

[原有六个模板](../../examples/folio/templates.json)涵盖对话、两条路线、垂直切片、重复测试、分人交接和倒金字塔。

![同一组对话和路线用三种主题绘制，依次为海报、手记和工程蓝图。](media/themes.png)

整篇排版时，`build` 根据标题关键词选主题。工作流用 `metro`，调试用 `terminal`，实验用 `field`，设计用 `studio`。未匹配时，教程用 `blueprint`，长文用 `journal`，故事用 `press`。也可为整篇或单张图指定[主题 `theme` 和强调色 `accent`](../../skills/layout-article/references/templates.md)。

### 在其他 AI 工具或终端中运行

上面的安装命令和 `$layout-article` 入口适用于 Codex。其他能读写文件、执行 Node.js 命令的工具也可在仓库根目录运行。第一行只需执行一次，后两行任选一行出图。每次选一个新目录，中文排版需要本机有中文字体。

```sh
npm ci --prefix skills/layout-article/scripts --ignore-scripts --no-audit --no-fund
node skills/layout-article/scripts/folio.cjs draw examples/folio/templates.json figures-01 --theme journal
node skills/layout-article/scripts/folio.cjs draw examples/folio/patterns.json figures-02 --theme terminal
```

本地图解不需要 API 密钥，也不会调用 ImageGen。需要场景插画时可以选用所在工具提供的生图能力，或使用自己的图片。整篇排版沿用 [build 命令](../../skills/layout-article/references/build.md)，为模板配置补上编号、插入位置、替代文字和图注。

## 拿到成稿之后

- 手机上直接打开 `reader.html`，或解压 `folio.zip` 打开 `index.html`。在线邮件案例可以亲手点两次。离线版用一张静态图展示全部状态。
- GitHub 可用 `article.md` 和配套图片。ZIP 还包含原稿、可编辑矢量图、可复用的排版方案和 `figures.md`。配图清单会写明位置、用途、来源及构建状态。私人稿件请先检查再分享。
- 有三个及以上二级标题时，Folio 自动添加纯文字目录。阅读版保留链接文字和脚注内容，去掉外链。含原网址的完整原稿单独保存在 ZIP 的 `source.md` 或 `source.txt` 中。
- 可以继续说“第二张图换成步骤图，第一张保留”或“只改配色”。保留原稿与上一版。重排时复用未变的图和 `overrides.css` 中的手调样式，发现成稿被直接改过就先停下核对。

[技能](../../skills/layout-article/SKILL.md)负责读稿、选择教程、长文或故事版式，判断哪里值得加图。[本地渲染器](../../skills/layout-article/references/build.md)执行排版方案，不上传原稿。情境插画可以用脱敏描述调用可用的生图工具。缺少依据就不做统计图，简短通知也可以留作纯文字。

[看午餐规则的三行对照图](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.zh-CN.html) · [再试六类合成样稿](../../examples/folio/README.md) · [反馈体验](https://github.com/PhunsukhWangdu/sidelight/issues/new?title=Folio%20feedback)

哪张图真的有帮助？哪里多余？排好后还改了几处？下次还会用吗？只需描述脱敏后的体验，请勿上传私人原稿。
