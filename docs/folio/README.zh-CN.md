# Folio

Folio 为成稿排版，在难懂的段落配图，保留原文措辞，输出适合手机、GitHub 和微信公众号的版本。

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

[六张样图的配置](../../examples/folio/templates.json)涵盖对话、两条路线、垂直切片、重复测试、分人交接和倒金字塔。AI 选出符合文章的图，填写标题和内容，本地渲染器负责布局、换行和导出。每张图都会生成可编辑的 SVG 和 1260 像素宽的 PNG。

![同一组对话和路线用三种主题绘制，依次为海报、手记和工程蓝图。](media/themes.png)

教程默认用蓝图风格 `blueprint`，长文用 `journal`，故事用 `press`。可以按读者和题材另选主题，在配置里指定 `theme` 和品牌色 `accent`。路线图还可以指定山路、林间小径或电路。查看[字段说明](../../skills/layout-article/references/templates.md)。

### 在其他 AI 工具或终端中运行

上面的安装命令和 `$layout-article` 入口适用于 Codex。其他能读写文件、执行 Node.js 命令的工具可以从仓库根目录直接运行下面两行。第一次用 npm 安装依赖，后续出图只需第二行。每次选一个新目录，中文排版需要本机有中文字体。

```sh
npm ci --prefix skills/layout-article/scripts --ignore-scripts --no-audit --no-fund
node skills/layout-article/scripts/folio.cjs draw examples/folio/templates.json figures-01 --theme journal
```

本地图解不需要 API 密钥，也不会调用 ImageGen。需要场景插画时可以选用所在工具提供的生图能力，或使用自己的图片。整篇排版沿用 [build 命令](../../skills/layout-article/references/build.md)，为模板配置补上编号、插入位置、替代文字和图注。

## 拿到成稿之后

- 手机上直接打开 `reader.html`，或解压 `folio.zip` 打开 `index.html`。在线邮件案例可以亲手点两次。离线版用一张静态图展示全部状态。
- GitHub 可用 `article.md` 和配套图片。ZIP 还包含原稿、可编辑矢量图、可复用的排版方案和 `figures.md`。配图清单会写明位置、用途、来源及构建状态。私人稿件请先检查再分享。
- 公众号版在 `wechat.html` 点“复制正文”，在编辑器内重新上传图片，复核样式、链接和脚注。已检查浏览器选区，尚未在公众号后台粘贴验收。
- 可以继续说“第二张图换成步骤图，第一张保留”或“只改配色”。保留原稿与上一版。重排时复用未变的图和 `overrides.css` 中的手调样式，发现成稿被直接改过就先停下核对。

[技能](../../skills/layout-article/SKILL.md)负责读稿、选择教程、长文或故事版式，判断哪里值得加图。[本地渲染器](../../skills/layout-article/references/build.md)执行排版方案，不上传原稿。情境插画可以用脱敏描述调用可用的生图工具。缺少依据就不做统计图，简短通知也可以留作纯文字。

[看午餐规则的三行对照图](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.zh-CN.html) · [再试六类合成样稿](../../examples/folio/README.md) · [查看验收记录](../../examples/folio/checks.md) · [反馈体验](https://github.com/PhunsukhWangdu/sidelight/issues/new?title=Folio%20feedback)

哪张图真的有帮助？哪里多余？排好后还改了几处？下次还会用吗？只需描述脱敏后的体验，请勿上传私人原稿。
