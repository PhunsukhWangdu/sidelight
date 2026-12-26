# Folio · Reading room / 合成样稿

[English guide](../../docs/folio/README.md) · [简体中文指南](../../docs/folio/README.zh-CN.md)

All drafts, situations and numbers here are synthetic. 本目录只使用为演示撰写的合成稿件与数据。

| Draft / 原稿 | Finished edition / 成稿 | Editorial choice / 排版判断 |
| --- | --- | --- |
| [Two clicks](mail.en.md) | [Tap twice](https://phunsukhwangdu.github.io/sidelight/folio/read.html) · [GitHub](github/en/article.md) · [ZIP](../../docs/folio/samples/mail.en.zip) | One comparison after the first description of both actions |
| [点两次](mail.md) | [亲手点两次](https://phunsukhwangdu.github.io/sidelight/folio/read.zh-CN.html) · [GitHub](github/zh-CN/article.md) · [ZIP](../../docs/folio/samples/mail.zip) | 两种操作第一次都变为已读，第二次才分岔 |
| [Borrowing data / 借阅数据](counts.md) | [Chart / 条形图](https://phunsukhwangdu.github.io/sidelight/folio/samples/counts.html) · [ZIP](../../docs/folio/samples/counts.zip) | 3 + 9 + 6 = 18 of 36. 每架原有 12 本，游记借出 9 本，占四分之三 |
| [Code and table / 代码和表格](tutorial.md) | [Tutorial / 教程](https://phunsukhwangdu.github.io/sidelight/folio/samples/tutorial.html) · [ZIP](../../docs/folio/samples/tutorial.zip) | A branch and a boundary. 先判断借书卡能不能用，再看额度 |
| [Short story / 三楼的港口](story.md) | [Illustrated story / 图文故事](story.illustrated.md) · [Art / 插画](boat.png) | A reflection explains the title. 由图像模型为虚构情境生成原创插画 |
| [Bilingual essay / 中英混排](long.md) | [Essay / 长文](https://phunsukhwangdu.github.io/sidelight/folio/samples/long.html) · [ZIP + PDF](../../docs/folio/samples/long.zip) | Keep the original spread and footnotes. 保留原图、引文和脚注，目录用纯文字 |
| [Notice / 通知](notice.txt) | [Text / 纯文字](https://phunsukhwangdu.github.io/sidelight/folio/samples/notice.html) · [ZIP](../../docs/folio/samples/notice.zip) | No illustration needed. 原文已足够清楚 |
| [Unsupported claim / 缺少来源](unknown.md) | [Text / 纯文字](https://phunsukhwangdu.github.io/sidelight/folio/samples/unknown.html) · [ZIP](../../docs/folio/samples/unknown.zip) | No baseline or time range. 保留疑问，不画推测的数字 |

Reading copies omit external links. Each ZIP preserves the original draft separately. 阅读版无外链，完整原稿单独保存在压缩包里。

## Rebuild / 重新生成

From the repository root, choose new output folders each time. 在仓库根目录运行，每次使用新目录。

```sh
cd skills/layout-article/scripts && npm ci --ignore-scripts --no-audit --no-fund && cd ../../..
node skills/layout-article/scripts/folio.cjs inspect examples/folio/mail.md
node skills/layout-article/scripts/folio.cjs build examples/folio/mail.md edition-01 --plan examples/folio/mail.json
node skills/layout-article/scripts/folio.cjs build examples/folio/story.md edition-02 --plan examples/folio/story.json
node skills/layout-article/scripts/folio.cjs draw examples/folio/patterns.json figures-01 --theme terminal
```

Use a matching JSON file when present. Omit `--plan` for the essay, notice and unsupported claim. The CLI renders editorial choices. The installed skill makes those choices when given a draft.

有同名 JSON 时一起传入。混排长文、通知和缺来源样稿可省略 `--plan`。命令行按方案渲染，直接调用技能时由它读稿、决定图放在哪儿并完成渲染。

For diagrams alone, use [six original templates](templates.json) or [eight new ones](patterns.json) with `draw`. 只需配图时，可从两份 JSON 中选模板，用 `--theme` 切换主题。[预览四套新主题](../../docs/folio/media/patterns.png)

## Verify the build / 验证构建

After setup, run the following from the repository root. The last two commands need Python, Playwright and Chromium. Set `BROWSER_CHANNEL=chrome` to use installed Chrome.

完成上面的依赖安装后，在仓库根目录运行。最后两条命令需要 Python、Playwright 和 Chromium，可设置 `BROWSER_CHANNEL=chrome` 使用本机 Chrome。

```sh
node --test test/folio*.test.cjs
node tools/folio-site/build.cjs --check
python3 tools/folio-site/check.py
python3 tools/folio-site/editions.py
```
