# Weave · Turn scattered notes into an article

**Weave is a writing assistant for Codex.** Paste a message today, add what you tried tomorrow, and tell Weave who you’re writing for when you’re ready. It brings the notes on that topic together in one article.

Start a new chat on the same computer and name the topic to pick up where you left off. If you learn something new, ask Weave to revise just the part that changed and keep the opening you wrote.

[Compare notes and draft](https://phunsukhwangdu.github.io/sidelight/weave/#start) · [Install](#install) · [中文](README.zh-CN.md)

## Three notes become a guide for parents

Imagine you’re planning a trip to the lake. Over the week, you collect three notes.

- **Monday**　A friend says the south gate is closest to the station.
- **Wednesday**　Took the stroller today. There are three flights of stairs between the south gate and the lake.
- **Friday**　Tried the east gate. Five minutes longer, but flat all the way.

You ask Weave to write a short guide for parents bringing a stroller. Here’s one possible draft.

> **Which gate should you use with a stroller?**
>
> Take the east gate. The south gate is closer to the station, but you’ll have to carry the stroller down three flights of stairs. The east route adds five minutes and stays flat all the way to the lake.

The next day you tell Weave, “It was five extra minutes on my own, but ten with the stroller. Keep the opening.” Only the last sentence needs to change.

> With a stroller, allow an extra ten minutes for the flat route from the east gate.

## Install

You’ll need Codex and Node.js 18 or later. [Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in the `sidelight-main` folder. If you already have a clone, use its root directory.

```sh
node bin/skill.cjs install weave-notes
```

**Start a new Codex chat** and paste this to try the example.

```text
$weave-notes Turn these notes into a short guide for parents visiting the lake for the first time. The south gate is closest to the station. There are three flights of stairs on that route. The east gate takes five minutes longer but the path is flat.
```

## Work on the same article over several days

Use the same topic name each time. These requests can go in separate chats.

**Save the first note**

```text
$weave-notes Start a topic called “Lake guide.” A friend says the south gate is closest to the station. Save this for later. No draft yet.
```

**Add what you found**

```text
$weave-notes Add this to “Lake guide.” I tried both routes. The south gate has three flights of stairs. The east route adds five minutes but is flat all the way.
```

**Write for a reader**

```text
$weave-notes Write “Lake guide” for parents visiting for the first time. Start with which gate to use with a stroller, then explain why. List open questions separately for me.
```

## Check what made it into the article

Weave keeps the original notes alongside the article. A separate table shows which note supports each point and where it appears in the draft. Unresolved disagreements go on a list of questions for you to check.

[Explore a longer example](https://phunsukhwangdu.github.io/sidelight/weave/#example). Seven notes about skill reminders in Codex become a beginner’s guide. Select a highlighted sentence to see its sources. Then remove one sentence and see what the check catches. The website uses a fixed example. Your own drafts are editable Markdown files.

[First draft](../../examples/weave/history/001/article.en.md) · [Revised article](../../examples/weave/article.en.md) · [Notes](../../examples/weave/sources.en.md) · [Coverage](../../examples/weave/coverage.en.md) · [Open questions](../../examples/weave/questions.en.md) · [Changes](../../examples/weave/changes.en.md)

## Where your work lives

Weave keeps a folder for each topic under `~/.weave-notes/` on your computer. It works with material you supply and doesn’t look through other chats. The local helper makes no network calls. Your usual Codex data settings apply to what you share with Codex.

The [shared installer](../../bin/skill.cjs) adds only [Weave](../../skills/weave-notes/SKILL.md) under `$CODEX_HOME/skills/weave-notes`. The default Codex home is `~/.codex`. It stops if the name is taken and leaves existing rules alone. Use `node bin/skill.cjs status weave-notes` to check the installation or `node bin/skill.cjs uninstall weave-notes` to remove it. Your notes stay in place. For an earlier installation made with `node bin/install-weave.cjs`, move the skill folder printed by that installer outside the skill search path.

<details>
<summary>Files and custom storage</summary>

Set `WEAVE_HOME` to an absolute private path outside your projects and skill folders to use a different location.

| Files | Purpose |
| --- | --- |
| `topic.md`, `sources.md` | The audience, your last checkpoint and an index of the notes. |
| `sources.jsonl` | Original notes in import order. Identical origin, kind and text reuse one ID. |
| `article.md`, `draft/`, `history/` | The article, working draft and saved versions. You can compare conflicting edits before saving. |
| `points.jsonl`, `coverage.md` | Each point, its source and its destination in the draft. |
| `questions.md`, `changes.md` | Uncertainties and a short record of revisions. |

</details>

## Verify locally

The helper can flag a recorded passage that disappears in an edit. If a point never made it into the checklist, you still need to compare the draft with the original notes to spot the omission. These tests use the supplied example and temporary folders without calling a model.

```sh
node skills/weave-notes/scripts/weave.cjs verify examples/weave
node --test test/install-weave.test.cjs test/weave.test.cjs
```

[Omission test and limits](verification.md) · [Workflow and file format](../../skills/weave-notes/references/workflow.md)

[English film](../../assets/weave/weave.mp4) · [中文视频](../../assets/weave/weave.zh-CN.mp4) · [Loop](../../assets/weave/weave.gif) · [How the films were made and checked](../../tools/weave-video/README.md)

Public preview. No license has been selected.
