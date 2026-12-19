# Folio checks / 验收记录

## Reproduce / 复验

Run from a clone with Node and npm. The two browser scripts use Python Playwright with Chromium installed. Set `BROWSER_CHANNEL=chrome` to use a local Chrome installation.

在仓库根目录运行。浏览器脚本需要 Python Playwright 和 Chromium，可设 `BROWSER_CHANNEL=chrome` 使用本机 Chrome。

```sh
cd skills/layout-article/scripts && npm ci --ignore-scripts --no-audit --no-fund && cd ../../..
node --test test/folio.test.cjs test/folio-figures.test.cjs
node tools/folio-site/build.cjs --check
python3 tools/folio-site/check.py
python3 tools/folio-site/editions.py
```

## What failed first / 初测发现

In the first 390 px phone proof, the first-click label lined up with the buttons. CSS Grid was placing the row labels automatically. Reserving the button row aligned all three steps and the counters. The browser test now compares the vertical centers of every label and its two states at each width.

第一张 390 像素预览中，“第一次”跑到了按钮那一行。给按钮行显式留位后，三个状态和通知数都对齐了。回归测试逐行比对中间标签和两列状态的中心坐标。

An early English diagram also rejected “Unread” with the envelope enabled. The spacing was corrected and both language fixtures now verify all six cells and four arrow directions. Reordering the keys of a plan once discarded a manual color change. The reuse test now changes the key order and replaces only the second figure.

英文图初版预留宽度不足，带信封图标时拒绝渲染“Unread”。调整间距后，两种语言的六个状态格和四个箭头均通过测试。另一次复验发现，单纯调换方案字段顺序会丢失手调配色。现在用相同内容复用原图，回归测试会调换字段顺序并只替换第二张图。

## Scope / 范围

- 14 Folio tests passed with rendering dependencies installed. A clean, isolated Codex home discovered the skill. Node 18 rendered the email sample. No account changes or live posts were involved.
- Eight synthetic bundles opened after extraction with network access disabled. Chromium checked the folder edition, standalone HTML and WeChat preview at 320, 390, 768 and 1440 CSS pixels. Both languages of the comparison and reading pages passed the same width matrix. The interactive sample also passed a 390 px touch emulation.
- Source copies matched byte for byte. Markdown drafts matched after removing the marked figure additions. Checks covered block order, generated positions, links, repeated footnotes, copy selection, local image loading, the runnable tutorial and its table, missing evidence, failed rendering, fresh destinations and manual revisions. All three pages of the long PDF were inspected.
- Browser copy tests isolate the clipboard. No physical handset or paste inside the WeChat editor was tested. Rendering checks do not establish whether real readers found a figure helpful.

14 项 Folio 测试全部通过。全新隔离环境能发现技能，Node 18 可以生成示例。八个合成样例包均已解压断网打开。四档宽度覆盖文件夹版、单文件版、公众号预览和双语演示页。另做了 390 像素触摸模拟。

留存原稿逐字节一致，去掉有标记的新增配图后，Markdown 与原稿一致。另核对了段落次序、插图位置、链接、重复脚注、复制选区、本地图片、教程代码与表格、证据缺失、绘图失败恢复、改稿保护和三页长文 PDF。浏览器复制测试隔离了剪贴板，未在实体手机或公众号后台粘贴验收，尚无真实试用数据。
