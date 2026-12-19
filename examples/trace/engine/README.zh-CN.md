# 三种讲清原理的画法

[English](README.md) · [Trace 技能](../../../skills/trace-concept/SKILL.md) · [制作指南](../../../skills/trace-concept/references/authoring.zh-CN.md)

可以在 Codex 里直接提问，也可以先下载交互页，用浏览器离线打开。

## 箭头没动，为什么坐标变了？

```text
$trace-concept 用一个固定的箭头讲清楚，为什么换一组基，向量的坐标会变。先让我猜一猜，再给我看结果。
```

[中文交互页](basis.zh.html) · [输入数据](../../../skills/trace-concept/samples/basis.zh.json)

![目标在固定网格上向右三格、向上两格。向右一步改为三格后，目标坐标变为一和二。](basis.zh.svg)

点“播放”，试着在两处停顿时预测下一步。背景网格不动，目标也不动。向右一步能走三格时，只要向右走一步、向上走两步就能到达原处。再把向上的步长改成两格试试。

## 两个人问同一个价格，需要查几次数据库？

[英文交互页](cache.html) · [输入数据](../../../skills/trace-concept/samples/cache.json)

![第一次查询留下了一份价格副本。第二次查询用它就能拿到 7 美元的价格。](cache.svg)

看完第八步，点“Expire the copy”，让缓存里的副本在第二次查询前过期。杯子的价格始终是 7 美元，数据库读取次数从一次变成了两次。[示例脚本](make.cjs)分别计算了两种情况，只比较读取次数，没有测量服务器速度。

## 只改原数组，谁会跟着变？

![原数组的视图读到 42 和 9，独立副本仍是 7 和 9。](typed-array.zh.svg)

这道题的关键在于是否共用同一段存储空间。图中用同一组格子表示原数组和视图共享的两个字节。[可运行的实验](typed-array.cjs)先在 JavaScript 的 `Uint8Array` 上创建视图和副本，再修改原数组并核对结果。可查阅 MDN 对 [subarray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/subarray) 和 [slice](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/slice) 的说明。

## 自己运行

使用 Node.js 18 或更高版本，在仓库根目录运行。输出目录要选还不存在的路径。

```sh
node skills/trace-concept/scripts/render.cjs skills/trace-concept/samples/basis.zh.json --out my-lesson
node --test test/trace-engine.test.cjs
```

维护者可以运行 `node examples/trace/engine/make.cjs`，重新生成两份技能自带的 JSON 示例，以及本目录中的 HTML 和 SVG。此命令会覆盖这些生成文件。[制作指南](../../../skills/trace-concept/references/authoring.zh-CN.md)介绍如何导出 PNG、MP4、字幕和添加 WAV 旁白。

另有两项需要额外工具的测试。按指南安装绘图依赖和 FFmpeg 后，设置环境变量 `TRACE_TEST_MEDIA=1` 再运行测试，用合成测试音检查音视频时长和图片。Node 能找到 Playwright 且已安装对应的 Chromium 时，设置 `TRACE_TEST_BROWSER=1` 可检查播放控制和不同屏幕下的布局。若要使用本机 Chrome，再设置 `TRACE_CHROME_CHANNEL=chrome`。
