![Sidelight · Home of Skill Radar](assets/header.svg)

## Skill Radar

**Find the right skill without remembering its name.** Skill Radar looks at the skills available in a Codex chat and suggests one when the task changes. Routine edits get no reminder.

[Try it](#try-it)　·　[Read the skill](skills/skill-radar/SKILL.md)　·　[Chinese guide](README.zh-CN.md)　·　[Share feedback](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

> **Example** · A chat with a test-driven development skill installed
>
> **You**　“Double-clicking Pay creates two orders. The bug reproduces every time.”
>
> **Radar**　“Try `$tdd` to capture the double click in a failing test before changing the handler.”
>
> **You**　“Rename the test to describe the expected behavior.”
>
> *No further suggestion. The task continues.*

Radar suggests a skill. It never launches one on its own.

## Try it

**Already use skills?** From the root of a project, install just Skill Radar for Codex with the [skills CLI](https://skills.sh/docs/cli). Review the [instructions](skills/skill-radar/SKILL.md) first.

```sh
npx skills add PhunsukhWangdu/sidelight --skill skill-radar -a codex
```

<details>
<summary>Prefer to install through Codex?</summary>

Paste this into a Codex chat with Skill Installer available.

```text
$skill-installer Install https://github.com/PhunsukhWangdu/sidelight/tree/main/skills/skill-radar
```

The installer uses your personal Codex skills directory by default. Pick one installation method to avoid duplicates.
</details>

Open a new Codex chat in that project. Pick one of these modes.

**Ask once** · Replace the example with a real task.

```text
$skill-radar A checkout bug now reproduces reliably. Which available skill would help next, and why? Only recommend one.
```

**Get occasional reminders** · Enable for this chat.

```text
$skill-radar Turn on reminders in this chat. Suggest one skill when the task changes and it would clearly help. Stay quiet on routine edits.
```

Say “Pause skill reminders” to stop. A new conversation needs its own opt-in. The skill adds no background process, file scan, or separate logging. It only knows the skills visible to the current agent. With no good match, a direct question gets a practical next step.

### New to skills?

Try a controlled example with [Paired Cases](skills/paired-cases/SKILL.md), another skill in this collection. Install it alongside Radar, then open a new chat.

```sh
npx skills add PhunsukhWangdu/sidelight --skill paired-cases -a codex
```

```text
$skill-radar Free shipping starts at $100, but checkout checks for more than $100. Which skill can show the difference with two nearly identical carts?
```

With both skills visible, expect a suggestion for `$paired-cases`. To actually run it, ask for `$paired-cases` with the same checkout rule. Compare `$100.00` and `$100.01`.

## More from Sidelight

| Skill | When to use it |
| --- | --- |
| [Paired Cases](skills/paired-cases/SKILL.md) | Expose a subtle rule change with two inputs that differ by one fact. [Worked example](examples/queue.md#one-job-two-decisions) |
| [First Run Review](skills/first-run-review/SKILL.md) | Find the first step in a quickstart that depends on the author's setup. |

**Public preview** · No license has been selected. Behavior depends on the host and available skills. The install CLI has its own [telemetry settings](https://skills.sh/docs/cli#telemetry).

[Report a helpful suggestion, a miss, or an interruption](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose). One anonymized example is enough. Keep private code and full chats out of public issues.
