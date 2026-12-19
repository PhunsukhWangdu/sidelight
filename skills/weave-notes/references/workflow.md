# Local workflow

Run `node "<skill-folder>/scripts/weave.cjs" COMMAND ...` from any directory. Substitute the actual installed skill path. No npm packages or network service are needed. With no Node, follow the same plain-file conventions manually in a private location, keep versions separately and disclose that mechanical checks were not run.

## Capture and resume

- `list` lists only topic names and titles. `init radar "Does Radar read every skill?"` creates a new topic. Use a short ASCII slug such as `radar`. The default is `~/.weave-notes/<slug>/`. An explicit absolute `WEAVE_HOME` can select a private root outside Git. Never use a public project, the skill folder or a shared drive for personal notes.
- `add radar question "A · initial question"` reads **one verbatim UTF-8 record on stdin**. Use file redirection or a quoted heredoc for plain text, never interpolate notes into shell code. The kind is one of `question observation ai quote judgment hypothesis correction unread`. Use a stable origin (label, filename and lines, date, URL, conversation and turn, or part number). For `unread`, use empty stdin and put the locator in the origin. Later add a readable record with the same origin. Do not append a placeholder to the article.
- `status radar` prints the path, short topic note, source index and draft status. Update `topic.md` after a batch with audience, last reviewed S number and next step. The first line is the title. `sources.jsonl` is append-only, one object per line in import order (S001 is line 1). Read the specific line for an exact quote. Reimporting identical text with the same kind and origin reuses its ID. Keep distinct origins, combine equivalent claims in the map and never count repeats as independent tests.

## Draft files

Run `draft radar` once, then edit only the four author files under `draft/`. If already present, inspect that draft first. Never regenerate a working draft over an existing one. Start with the live wording, including manual changes. Maintain these UTF-8 files in the user's language.

- `article.md` has a title and unique Markdown headings. Keep the evidence map out of the article.
- `points.jsonl` has one JSON object per line. Assign the next unused K number, never renumber, delete or recycle one. Use short contiguous exact quotes in `refs` keyed by S number. Include all origins. For `body` or `appendix`, copy the full heading text without # into `section` and a distinctive literal passage **including the qualifier** from under that heading into `anchor`. Preserve Markdown punctuation. Shorten a quote only when its meaning survives. A wording change requires checking the new wording before updating an anchor.
- `questions.md` identifies each `pending` K number and unresolved unread S number, the uncertainty, and a way to resolve it. Say explicitly when none remain.
- `changes.md` briefly identifies additions, corrections, open items and review scope. Use `merged` or `corrected` only with a direct target that has its own location or open question. Explain the decision in the claim or changes. Mark an unplaced point `missing` until addressed. Do not use pending to hide omissions.

Example records for the raw note “I only tested it offline. I couldn't check sync.”

```jsonl
{"id":"K001","claim":"The test was offline.","refs":{"S001":"only tested it offline"},"state":"body","section":"Test limits","anchor":"tested offline only"}
{"id":"K002","claim":"Sync is untested.","refs":{"S001":"couldn't check sync"},"state":"pending"}
```

A later duplicate can use `"state":"merged","target":"K001"` with its own ID, claim and references. Keep disputed claims pending unless evidence resolves them.

## Review and save

- `check radar` checks the draft if open, otherwise the saved files. The draft's `coverage.md` is generated from the points, so edit the points instead. Read the actual passages as well. Each read source needs a reference. That alone cannot catch a second fact never extracted from that source. A changed quote can flag a harmless rewrite too.
- `save radar` rechecks and saves a numbered snapshot under `history/` plus the live files. **Both check and save return nonzero for hand edits**, even when all mappings pass. Compare the last snapshot with the live edits and the live text with the proposal in `draft/conflict.md`. If all hand edits survive verbatim and the changes are independent, finish with `save radar --reviewed`. If they overlap, show the disputed passages and wait for the author's resolution first. The reviewed save keeps the pre-save text too. A successful save moves any extra files you left in the draft folder to that version’s `history/NNN/extras/`. If `check` reports hand edits with no draft open, run `draft`, then `check` to see the difference.
- If live files changed **after** drafting started, keep the old draft for comparison by moving it to a unique sibling folder, run `draft` again and reapply only approved changes. If sources changed, review the additions and refresh the draft in the same way. A stale draft cannot be saved with `--reviewed`.
- `verify PATH` checks a standalone copy of a topic read-only, without looking at the private store. It checks the main article, not alternative translations or media. A failure returns a nonzero exit code. List all remaining gaps even if saving is blocked.
