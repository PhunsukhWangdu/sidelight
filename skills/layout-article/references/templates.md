# 14 local diagram templates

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
| Trace evidence from one source through a second | trace | from and via [name,detail], branches [[name,detail], …] ×2–3. Optional edges [first,branch 1,branch 2,…] |
| Show the reusable prefix in successive rounds | prefix | parts [first,second,…] ×2–4. Optional legend [reused,new]. No implied quantities. |
| Follow feedback through a loop | cycle | center, steps [[name,detail], …] ×4 clockwise from the top |
| Check a condition and retry on failure | gate | start, check, fail [label,next action], pass [label,next action] |
| Separate a goal, constraints and assumptions | brief | subject, fields [[name,value], …] ×2–6 |
| Map each situation to a change | matrix | rows [[category,before,after], …] ×2–5 |
| Split work and bring results together | lanes | from, lanes [[name,detail], …] ×2–4, to |
| Emphasize a stage in a sequence | timeline | steps [[name,detail], …] ×2–6. Optional focus is a one-based step number. |

Each accepts a plain-text `note`. Give each row in a brief, matrix, lanes or timeline diagram a distinct label. For instance, the following figure takes just one line in the plan.

```json
{"type":"gate","title":"Can the task finish?","start":"Request review","check":"Tests pass?","fail":["No","Fix and retry"],"pass":["Yes","Report results"]}
```

## Choose a visual style

Match the theme to the article. In `build`, title keywords select one of the first four themes. For other titles and standalone `draw`, the article style supplies the fallback.

| Theme | Good for | Visual cues |
|---|---|---|
| metro | Parallel work, collaboration, workflows | Transfer stations and colored lines on cream |
| terminal | Debugging, tests and logs | Dark console, lime prompt and numbered steps |
| field | Experiments, observations and retrospectives | Punched notebook, green rules and serif type |
| studio | Design, interviews and product decisions | Geometric heading, rounded panels and pink accents |
| press | Stories | Bold outlines and offset shadows |
| blueprint | Tutorials | Drafting grid and fine rules |
| journal | Essays | Soft paper and centered serif titles |

The priority for `theme` and six-digit `accent` is individual figure, CLI flag, plan, then default. To compare all figures under one theme, omit individual settings and run `--theme metro` or another preset. Keep unbroken words short, check local font coverage and review line breaks at phone width.
