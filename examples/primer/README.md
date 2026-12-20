# Primer

Primer turns a difficult topic or a technical draft into a beginner’s guide with examples and a question to check understanding.

[Watch the 30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [Draft](articles/meeting-draft.md) · [Full article](articles/meeting.md) · [Install](#install) · [中文](README.zh-CN.md)

> `$write-primer` Rewrite this draft for someone sharing AI meeting notes for the first time. Show what to check before hitting send.

[![Primer · Attach a draft in Codex, name the reader and compare the rewrite](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/#film)

The fictional draft opens with “Semantic fidelity in AI-generated meeting summaries.” Primer gives the reader a colleague waiting for a launch date. At the end, the reader has three questions to ask before sending the next summary.

## Install

[See a rewrite](https://phunsukhwangdu.github.io/sidelight/primer/) · [Star Sidelight on GitHub](https://github.com/PhunsukhWangdu/sidelight)

For all your projects, [download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. With Node.js 18+ run this once.

```sh
node bin/skill.cjs install write-primer
```

This adds Primer to your Codex home. From the same folder, `node bin/skill.cjs status write-primer` checks it and `node bin/skill.cjs uninstall write-primer` takes it off the skill list.

<details>
<summary>Only need Primer in one project?</summary>

Skip the command above. From the Sidelight root, run `node examples/primer/tools/install.cjs "/absolute/path/to/project"` with the full path to an existing project. This copies [four files](../../skills/write-primer) into its `.agents/skills/write-primer/` folder, stopping at an existing copy. To remove this local installation, move just that copy outside the skills directory.

</details>

Start a **new Codex chat** in the project and try one message at a time.

```text
$write-primer Rewrite this draft for someone sharing AI meeting notes for the first time. Show what to check before hitting send.

Semantic fidelity in AI-generated meeting summaries

Compression can omit preconditions and alter the level of commitment. Verify key conclusions against the original statements before distribution.

For example, someone said, “If the tests pass on Thursday, we could let two customers try it on Friday.” The AI notes say, “Launch on Friday.” Nobody approved the plan.

Review the date, scope and decision status. Flag unresolved items.
```

Read the result as a new colleague. Is it clear that Friday was a proposal? Which words would you check against the transcript? The exact wording can vary.

```text
$write-primer Rewrite this guide for a first-time user. Keep paragraph three verbatim. Give each step a visible check. [Paste your draft.]
```

By default you get an article and necessary sources. Ask for a test, a second audience or a new example where you got stuck. Check claims before publishing. A fluent explanation can still miss a condition.

More examples · [Technical rewrite](articles/read.md) · [Averages on a bus](articles/bus.zh-CN.md) (Chinese)

## What was checked

[Six trial inputs and a failed draft](tests/runs.zh-CN.md) · [Local verification](tests/verification.md) · [Skill instructions](../../skills/write-primer/SKILL.md)

The author checked the examples and used independent model reviews. The first draft left out a limit. A revised passage and a new question address it. **No human reader results yet.** A five-reader pilot is prepared in Chinese. Small samples can help locate confusing passages.

For offline use, open `docs/primer/index.html` in the checkout. The pages use local assets and make no tracking requests. Public preview by [PhunsukhWangdu](https://github.com/PhunsukhWangdu). No license has been selected.
