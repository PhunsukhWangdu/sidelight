# Three ways to explain a mechanism

[简体中文](README.zh-CN.md) · [Trace](../../../skills/trace-concept/SKILL.md) · [Build your own](../../../skills/trace-concept/references/authoring.md)

Try a question in Codex, or open a downloaded HTML example in your browser. The two interactive lessons are self-contained. They run offline.

## Does a saved price avoid a second read?

```text
$trace-concept Show me how a cache can save a database read. Let me change just one thing, whether the copy expires.
```

[Interactive file](cache.html) · [Input](../../../skills/trace-concept/samples/cache.json)

![A shop finds a saved price of $7. A second price lookup can use that copy.](cache.svg)

Play until the second shopper arrives. Keep the copy and finish the lookup. Now select **Expire the copy** at the same step. The price stays at $7. The model counts one extra database read when the copy expires. The [example generator](make.cjs) computes both paths in memory. It measures no server latency.

## What happens to a vector when the unit changes?

[Interactive file in Chinese](basis.zh.html) · [Input](../../../skills/trace-concept/samples/basis.zh.json)

![A fixed arrow reaches grid location (3,2). Tripling the horizontal unit changes the coordinates to (1,2).](basis.zh.svg)

The grid remains fixed. Take a step three squares to the right instead of one. The same destination now takes one step to the right and two up. Try changing the vertical step as well.

## Which result sees an edit?

![An edit changes the shared view to 42 and 9, while the separate copy retains 7 and 9.](typed-array.svg)

This question is about shared storage. A custom diagram uses the same two boxes for both the original bytes and the view. The [runnable experiment](typed-array.cjs) creates both results **before** editing the middle byte. It checks the backing buffers and the values read after the edit. This example uses a JavaScript `Uint8Array`. See MDN on [subarray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/subarray) and [slice](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray/slice).

## Reproduce

From the repository root with Node.js 18+, use a fresh output folder.

```sh
node skills/trace-concept/scripts/render.cjs skills/trace-concept/samples/cache.json --out my-lesson
node --test test/trace-engine.test.cjs
```

For maintainers, `node examples/trace/engine/make.cjs` regenerates the two bundled sample JSON files and the HTML and SVG examples here. Changes to generated files will be replaced. The [renderer guide](../../../skills/trace-concept/references/authoring.md) covers PNG, MP4, subtitles and WAV narration.

Two optional tests exercise external tools. After installing the documented rasterizer and FFmpeg, set `TRACE_TEST_MEDIA=1` for the same test command to check PNG, video and audio timing with a synthetic tone. With Playwright and its Chromium available to Node, set `TRACE_TEST_BROWSER=1` for playback and layout checks. To use an installed Chrome with Playwright, also set `TRACE_CHROME_CHANNEL=chrome`.
