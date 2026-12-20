# Primer

Primer turns scattered notes and rough drafts into a clear article that walks a newcomer through a difficult idea.

[Watch the 30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [Draft](articles/meeting-draft.md) · [Full article](articles/meeting.md) · [Install](#install) · [中文](README.zh-CN.md)

Select Primer in your AI assistant. Paste your material and say who the article is for.

> Turn these notes into an article for beginners. Start with the main question, then explain why it matters and what to do.

[![Primer · From scattered notes to a clear article for beginners](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/#film)

Primer finds a central question, combines overlapping ideas and builds an explanation in the order the reader needs. The output is a complete article.

## Install

[See a rewrite](https://phunsukhwangdu.github.io/sidelight/primer/#read) · [Star Sidelight on GitHub](https://github.com/PhunsukhWangdu/sidelight)

The [skill folder](../../skills/write-primer) contains SKILL.md and its references. For other tools that accept SKILL.md folders, follow the host’s import instructions and keep the folder intact. Compatibility outside Codex has not been verified.

### Codex · tested installer

For all your projects, [download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. With Node.js 18+ run this once.

```sh
node bin/skill.cjs install write-primer
```

This adds Primer to your Codex home. From the same folder, `node bin/skill.cjs status write-primer` checks it and `node bin/skill.cjs uninstall write-primer` takes it off the skill list.

<details>
<summary>Only need Primer in one project?</summary>

Skip the command above. From the Sidelight root, run `node examples/primer/tools/install.cjs "/absolute/path/to/project"` with the full path to an existing project. This copies [four files](../../skills/write-primer) into its `.agents/skills/write-primer/` folder, stopping at an existing copy. To remove this local installation, move just that copy outside the skills directory.

</details>

Start a **new Codex chat** in the project. Copy the entire optional trial below. It includes a fictional draft.

```text
$write-primer Rewrite this draft for someone sharing AI meeting notes for the first time. Show what to check before hitting send.

Semantic fidelity in AI-generated meeting summaries

Compression can omit preconditions and alter the level of commitment. Verify key conclusions against the original statements before distribution.

For example, someone said, “If the tests pass on Thursday, we could let two customers try it on Friday.” The AI notes say, “Launch on Friday.” Nobody approved the plan.

Review the date, scope and decision status. Flag unresolved items.
```

Read the result as a new colleague. Is it clear that Friday was a proposal? Which words would you check against the transcript? The exact wording can vary.

Template for your own material · replace the bracketed text before sending.

```text
$write-primer Rewrite this guide for a first-time user. Keep paragraph three verbatim. Give each step a visible check. [Paste your draft.]
```

By default you get an article and necessary sources. Ask for a test, a second audience or a new example where you got stuck. Check claims before publishing. A fluent explanation can still miss a condition.

More examples · [Technical rewrite](articles/read.md) · [Averages on a bus](articles/bus.zh-CN.md) (Chinese)

## What was checked

[Six trial inputs and a failed draft](tests/runs.zh-CN.md) · [Local verification](tests/verification.md) · [Skill instructions](../../skills/write-primer/SKILL.md)

The author checked the examples and used independent model reviews. The first draft left out a limit. A revised passage and a new question address it. **No human reader results yet.** A five-reader pilot is prepared in Chinese. Small samples can help locate confusing passages.

For offline use, open `docs/primer/index.html` in the checkout. The pages use local assets and make no tracking requests. Public preview by [PhunsukhWangdu](https://github.com/PhunsukhWangdu). No license has been selected.
