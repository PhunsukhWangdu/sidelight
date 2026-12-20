# Drawing a figure

Use one object in the plan’s `figures` array for each reading question. See [build.md](build.md) for anchoring and revision. The examples below are synthetic. Keep the source wording in the article. Use short, legible labels in its language, a textual equivalent in `alt`, and a reading cue or conclusion in `caption`. The renderer writes local SVG with editable text. It rejects labels that cannot fit instead of truncating them.

For dialogue, two routes, vertical slices, test replays, handoffs and inverted pyramids see [local templates](templates.md).

## Compare two paths

```json
{
  "id": "mail",
  "after": "the second makes it unread again",
  "purpose": "When do the paths diverge?",
  "alt": "The email starts unread. Both actions leave it read after one tap. Only Toggle read returns it to unread after the second.",
  "caption": "Read down each column. The difference appears on the second tap.",
  "type": "compare",
  "columns": ["Mark as read", "Toggle read"],
  "rows": [
    ["Start", "Unread", "Unread"],
    ["Tap 1", "Read", "Read"],
    ["Tap 2", "Read", "Unread"]
  ],
  "arrows": true,
  "symbol": "mail"
}
```

Each row pairs one shared label with the left and right states. Use 1–8 rows. Omit `arrows` for independent attributes. Omit `symbol` except for mail states Read, Unread, 已读 or 未读. Check initial, intermediate and final states separately, including any effect outside the diagram.

## Show a decision

For these remaining examples, add the same five fields `id`, `after`, `purpose`, `alt` and `caption` from the actual article.

```json
{
  "type": "flow",
  "steps": ["Review the draft", "Ready to share?"],
  "branches": [
    {"when": "Yes", "steps": ["Preview", "Export"]},
    {"when": "No", "steps": ["Revise"]}
  ]
}
```

Use 2–8 steps for a straight sequence. For a split, give 1–8 common steps ending in the decision, then two distinct conditions with 1–6 steps each. Follow each arrow to the actual endpoint. If the text requires loops or a merge, draw a separate SVG and include it as a local image.

## Show membership

```json
{
  "type": "layers",
  "layers": [
    {"label": "Applications", "items": ["Mail", "Calendar"]},
    {"label": "Services", "items": ["Delivery", "Sync"]}
  ]
}
```

Each box encloses members of one group. Use 1–6 groups with 1–6 entries each. No dependency, sequence or cause is encoded by proximity.

## Compare measured quantities

```json
{
  "type": "bars",
  "source": "Synthetic log",
  "period": "Day 1",
  "unit": "attempts",
  "denominator": "8 attempts",
  "values": [["Success", 6], ["Retry", 2], ["Failure", 0]]
}
```

These data would require a source paragraph and a complete Markdown table such as the following.

```md
Synthetic log for Day 1. There were 8 attempts.

| Outcome | Attempts |
| --- | ---: |
| Success | 6 |
| Retry | 2 |
| Failure | 0 |
```

Copy the source, period, unit and base verbatim from prose. Include every table row in order, with 1–10 distinct labels and nonnegative numeric values. The bar axis begins at zero and ends at the maximum. For percentages use `%` and values from 0 to 100 on a fixed 0–100 scale. Check the denominator and recompute the claims in context. Matching text alone cannot verify a source. If evidence is missing, keep the original prose or table, skip the graph and record the gap separately.

## Review

Open both the SVG and the exported display image. Verify the labels, direction, scale, character coverage, contrast and caption at phone width. If drawing fails, simplify the labels without changing the facts or make a custom local vector. Rebuild into a fresh directory and check again. Keep editorial concerns and failed checks out of the article.
