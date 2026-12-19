# Weave · Notes to article

[Read the article](../../examples/weave/article.en.md) · [Open the interactive example](https://phunsukhwangdu.github.io/sidelight/weave/) · [Install](#install) · [中文](README.zh-CN.md)

**Reminders added about 207 tokens. Does that cost extra on every turn?** The comparison only measured the input length at the start of a chat. Billing also depends on caching and the client.

Three notes carry that answer. D supplies the number, G explains what was measured, and E adds the billing caveat. Open `docs/weave/index.html` directly in a browser. Select **207 tokens** in the article, then try removing the billing sentence and checking the draft. The example works offline.

[First draft](../../examples/weave/history/001/article.en.md) · [Revised article](../../examples/weave/article.en.md) · [Source notes](../../examples/weave/sources.en.md) · [Coverage](../../examples/weave/coverage.en.md) · [Open questions](../../examples/weave/questions.en.md) · [Changes](../../examples/weave/changes.en.md)

## Install

[Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) and extract it, or clone the repository. In the folder containing `bin` and `skills`, run this command with Node.js 18 or later.

```sh
node bin/install-weave.cjs
```

The [installer](../../bin/install-weave.cjs) adds only [Weave](../../skills/weave-notes/SKILL.md) under `$CODEX_HOME/skills/weave-notes`. The default Codex home is `~/.codex`. It stops if the name is taken and leaves existing rules alone. Radar is optional. To remove Weave, check the path printed at installation and move that folder out of the skill search path. Your notes stay in place.

**Start a new Codex chat** and try this.

```text
$weave-notes Start a topic called “Reminder overhead.” Save this question for later without drafting yet. Does the skill list disappear when reminders are off?
```

Try continuing the same topic in another chat.

- **Collect**　`$weave-notes Add this local observation to “Reminder overhead.” With the same 113 skills, both lists were identical. Just save it for now.`
- **Write**　`$weave-notes Write “Reminder overhead” for a colleague new to Codex. Explain the list, what the test shows and which questions need more evidence.`
- **Revise**　`$weave-notes Add a qualification to “Reminder overhead.” The test did not compare bills. Only revise the affected passages, keep my opening and list additions, corrections and open questions.`

## Files and limits

Codex extracts points, writes and reviews their meaning. The [Node helper](../../skills/weave-notes/scripts/weave.cjs) tracks IDs, duplicates, versions and quoted text. It has no package dependencies or network calls. Supply only material you want your Codex environment to process. Your usual Codex data settings apply. Weave adds no chat search, background listener or automatic upload.

Topics live in `~/.weave-notes/<slug>/` by default. To change that location, set `WEAVE_HOME` to an absolute private path outside projects and skill folders. Keep personal notes separate from the public example under `examples/weave/` and out of distribution archives.

| Files | Purpose |
| --- | --- |
| `topic.md`, `sources.md` | Resume with the audience, checkpoint and short index. Open the relevant originals as needed. |
| `sources.jsonl` | Append-only originals in import order. Identical origin, kind and text reuse one ID. S004 is line 4. |
| `article.md`, `draft/`, `history/` | Edit the live article by hand. Weave works on a draft and keeps earlier versions. Hand edits trigger a comparison. Stale drafts cannot overwrite newer changes. |
| `points.jsonl`, `coverage.md` | Each point links a source excerpt to a destination. A harmless rewording can also trigger a warning. Check the meaning before updating the quoted passage. |
| `questions.md`, `changes.md` | Open questions, evidence needed and a short revision note. Paste the missing passage if a link cannot be read. |

## Verify locally

These commands read the supplied example or run in isolated temporary directories. They make no model calls.

```sh
node skills/weave-notes/scripts/weave.cjs verify examples/weave
node --test test/install-weave.test.cjs test/weave.test.cjs
```

[Omission test and limits](verification.md) · [Workflow and file format](../../skills/weave-notes/references/workflow.md)

[English film](../../assets/weave/weave.mp4) · [中文视频](../../assets/weave/weave.zh-CN.mp4) · [Loop](../../assets/weave/weave.gif) · [How the films were made and checked](../../tools/weave-video/README.md)

Public preview. No license has been selected.
