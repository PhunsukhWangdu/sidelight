![Sidelight · A second look at the things we miss](assets/header.svg)

[中文说明](README.zh-CN.md)　·　[Try it](#try-it)　·　[Worked example](examples/queue.md)　·　[Feedback](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

I had more than a hundred skills installed. When a bug finally became reproducible, I still had to remember which skill could help me turn it into a test.

**Skill Radar** started with that moment. It suggests one useful skill when the task changes. Two other skills cover mistakes I want to catch before shipping.

| When this happens | Ask for | What you get |
| --- | --- | --- |
| “I can reproduce it now. What next?” | [Skill Radar](skills/skill-radar/SKILL.md) | One available skill and a reason to use it, or a direct next step if none fits. |
| “These rules sound identical.” | [Paired Cases](skills/paired-cases/SKILL.md) | Two inputs that differ by one fact and expose the difference. |
| “It works on my machine.” | [First Run Review](skills/first-run-review/SKILL.md) | The first place a new reader would get stuck, plus a concrete fix. |

## Try it

**Start with an example.** A job should be ready when every dependency has finished. Someone rewrites that as “ready if the dependency list is empty”. What test would catch the mistake?

<details>
<summary>See the pair that separates the two rules</summary>

Keep one dependency A in the list. Change only whether A has finished.

| Input | Intended result | Shortcut |
| --- | --- | --- |
| A is unfinished | Waiting | Waiting |
| A is finished | Ready | Waiting |

The second row catches the regression. A test with an empty list would pass under both rules. [See the next question about worker capacity](examples/queue.md).

</details>

### Test in Codex

Review the [three skill folders](skills) first. You can ask Codex to install just one with its built-in skill installer.

```text
$skill-installer Install https://github.com/PhunsukhWangdu/sidelight/tree/main/skills/paired-cases
```

For all three, use this instead.

```text
$skill-installer Install skills/skill-radar, skills/paired-cases and skills/first-run-review from PhunsukhWangdu/sidelight. Skip any names already installed.
```

Start a new chat and try one of these prompts.

```text
$paired-cases A queued job is ready when all dependencies are done. Our code checks for an empty list. Show two examples that distinguish the rules.
```

```text
$skill-radar Suggest a skill when the next step changes in this chat. Keep quiet on routine edits. Do not run another skill just because you suggested it.
```

```text
$first-run-review Walk through this README as a new user. Identify the first missing step without executing commands.
```

Skill Radar uses the skill list visible in the current conversation. It has no background service, telemetry or disk scanner. Ask it to pause reminders at any time. A suggestion is not an execution record. For a one-off recommendation, ask “Which skill would help right now?”

## Feedback

This is a public preview. No license has been selected. The three skills are plain instructions, with no runtime dependencies. Results depend on the host and the skills it can see.

[Share a missed reminder, a rule that fooled the examples, or a confusing setup step](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose). A short, anonymized example is enough. Please keep private code and conversation logs out of public issues.
