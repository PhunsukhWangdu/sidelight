# Six local templates

Choose only the relations the reader needs. Use short labels from the article in its language. Prefer a single recurring example across related figures. Label invented scenarios as examples. No drawing code, image service or network access is needed after dependency installation.

For pictures alone, save a JSON plan and run `node "$FOLIO" draw plan.json NEW_DIR`. Set FOLIO to this skill's scripts/folio.cjs. The directory receives editable SVG and 1260px PNG pairs. Optional IDs default to fig-1, fig-2 and so on. Use short lowercase slugs for stable filenames. Use a fresh directory on each run.

```json
{
  "lang": "en", "theme": "journal",
  "figures": [
    {"type":"pyramid","title":"What gets fixed first?",
     "levels":[["Safety","Secure loose shelves"],["Access","Clear the aisles"],["Finish","Paint trim"]]}
  ]
}
```

For article builds, add **id, after, alt, caption** to each object as in [build.md](build.md). A question title can double as purpose. Add source for examples. Omit optional fields rather than supplying blanks.

| Use when | type | Fields after title |
|---|---|---|
| Compare conversations | dialogue | speakers [A,B], turns [[situation,A says,B replies], …] ×1–4 |
| Compare a detour with a shortcut | routes | paths [[winding route,detail],[direct route,detail]]. Optional scene (mountain, trail, circuit). Metaphor only, no measured distances or guaranteed gain. |
| Follow two tasks down through shared stages | slices | columns [A,B], rows [[stage,A step,B step], …] ×2–7. End with observable results. |
| Repeat one check | replay | action, expected, rows [[case,before,after], …] ×2–4. Pass means after exactly matches expected. Optional symbol (star, heart, bookmark, dot) with active (filled state). The figure prints the expected result. |
| Branch from a shared fact to two recipients | handoff | from, branches [[recipient,point,…],[recipient,point,…]], 1–4 points each |
| Rank priorities, widest first | pyramid | levels [[label,detail], …] ×2–6. Width conveys order only. |

Each accepts an optional note. Template text is plain text. Keep unbroken words short and ensure local fonts cover the manuscript. Keep one theme per article. Choose **press** for bold illustrated explainers (ink outlines and offset shadows), **blueprint** for technical procedures (dark drafting grid and fine rules), **journal** for reflective essays (serif, centered titles, softer paper). Omit theme for the style default (story → press, tutorial → blueprint, essay → journal). Use a brand accent like `"#61436a"` if appropriate. For quick comparisons pass `--theme press` or another preset. Check final glyphs and line breaks at phone width, especially after translating. Shorten any rejected labels without changing meaning.
