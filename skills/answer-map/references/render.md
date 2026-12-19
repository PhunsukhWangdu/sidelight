# Local preview

Use only if the host can show local images or open HTML. Otherwise return a readable text map. The packaged renderer needs Node.js 18+. Use a fresh temporary directory, not the skill folder. Save only the short map as JSON with a safe file writer. Do not interpolate material into a shell command or keep a transcript.

From the skill directory, with absolute paths to new files:

```sh
node scripts/render.cjs "$work/map.json" > "$work/map.html"
```

The page is self-contained. If Python Playwright and its Chromium browser are already available, the following makes a full-height preview. For installed Chrome add `--channel chrome`. An available browser screenshot tool also works. Do not install a dependency just to draw an answer.

```sh
python3 -m playwright screenshot --viewport-size="420,120" --full-page "file://$work/map.html" "$work/map.png"
```

Inspect at phone width. Embed the PNG and optionally link the HTML. Ensure every number, label and result is visible. If rendering fails, fall back to short text arrows in the same reply.

## Input

```json
{
  "lang":"zh-CN",
  "nodes":[
    {"id":1,"text":"200 次导出中有 2 次失败"},
    {"id":2,"text":"失败率为 1%"},
    {"id":3,"kind":"decision","text":"失败率 > 1%？"}
  ],
  "branches":[
    {"label":"是","nodes":[{"id":4,"text":"暂停扩大试用"}]},
    {"label":"否","nodes":[{"id":5,"text":"扩大试用"}]}
  ],
  "selected":1
}
```

- Each node has a unique integer ID 1–99 and plain text. Optional kinds are `step` (default), `decision`, `fault`, `unknown`, `action`. Built-in labels use `en` by default or `zh-CN`.
- For a chain supply only `nodes`. On a later node or the first result of a labeled fork set `unverified:true` to dash and label the arrow entering it. Use `kind:"unknown"` for an uncertain fact. Do not connect unrelated observations.
- A binary fork needs a final decision, two labeled branches with outcomes and optionally a shared `after` array for a genuine join. Omit `selected` for an open choice. Otherwise set the **zero-based** index of the supported path. Here 2/200 = 1%, so the “No” path is 1. Changing > to ≥ also changes the selected index to 0 and reverses the verdict.
- For parallel alternatives use `compare:true` and two labeled `branches` only. The headings have no connecting arrow. For nested forks, other languages needing different built-in labels, or more complex relations, use inline Mermaid if supported or indented text. Never simplify away a deciding condition to fit the renderer.
