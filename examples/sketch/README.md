# Sketch

**Too much text. Where’s the decision?** Ask `$answer-map` for a one-sentence answer and a numbered diagram. Correct a step to see what changes.

**[Skill source](../../skills/answer-map) · [Install guide](#install)** · [Try the interactive demo](https://phunsukhwangdu.github.io/sidelight/sketch/) · [Try a correction](#change-one-step) · [中文指南](README.zh-CN.md) · [21-second video](https://github.com/PhunsukhWangdu/sidelight/raw/refs/heads/main/examples/sketch/media/sketch.en.mp4)

![An export trial has two failures in 200 attempts. Changing step 3 from above 1% to at least 1% changes the decision from expand to pause.](media/sketch.gif)

*Simulated interaction with an illustrative rollout rule. The diagrams come from the [local renderer](../../skills/answer-map/scripts/render.cjs).*

## Change one step

**Does turning off Skill Radar free the space taken up by the skill list?**

<details>
<summary>Read the original answer and measurements</summary>

One local Codex CLI input listed 120 skills. The name and path lines used about 2,734 tokens, including about 19 for Radar’s line. The full skill instructions were outside that count.

A separate isolated comparison held 113 skills constant. The list matched character for character with reminders on and off. Enabling reminders added about 207 tokens, including the wrapper around the rules. Both observations estimate new-chat input length with o200k_base. The two samples cannot be subtracted to estimate a bill.

</details>

Turning reminders off leaves the skill list in place.

![Codex loads the list. Enabling reminders adds rules. Disabling reminders keeps the list. To shorten the list, check which skills are available.](previews/radar.before.en.png)

<details>
<summary>Correct ⑤ · “I just want quiet in this chat.”</summary>

![The first four steps are unchanged. Step 5 now says to pause skill reminders in this chat.](previews/radar.after.en.png)

⑤ changes the advice to “Pause skill reminders” in this chat. The conclusion about the list stays the same.

</details>

<details>
<summary>Expand ③ · Where did the extra tokens come from?</summary>

In the **113-skill comparison**, enabling reminders added around **207 tokens** for the rules and their wrapper. The unchanged list rules out extra list entries as the explanation for that difference.

</details>

[Open the interactive demo](https://phunsukhwangdu.github.io/sidelight/sketch/) or open [index.html](index.html) in a local checkout. Select any node to see its evidence. Try the correction and undo it. The page uses fixed examples and makes no model calls. It also works on a static web server.

## Install

For all your projects, [download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. With Node.js 18+ run this once.

```sh
node bin/skill.cjs install answer-map
```

This adds Sketch to your Codex home. From the same folder, `node bin/skill.cjs status answer-map` checks it and `node bin/skill.cjs uninstall answer-map` takes it off the skill list. Your reminder rules stay unchanged.

<details>
<summary>Only need Sketch in one project?</summary>

Skip the command above. From the Sidelight root run `node examples/sketch/install.cjs "/path/to/project"`, replacing the path with an existing project. This installer checks all four files and adds only [answer-map](../../skills/answer-map) to that project's `.agents/skills/`. It stops at an existing copy. To remove this local installation, move that folder outside the skills directory after checking for edits.

</details>

Start a **new Codex chat in the target project**. Send these three messages one at a time.

```text
$answer-map We saw 2 failures in 200 exports. Pause only above 1%, otherwise expand. Can we expand? Put the rule at ③.
③ Pause at 1% too. Keep the other steps and update the verdict.
Expand ③ only. Which words changed?
```

The expected decision goes from **expand** to **pause**. Try “diagram only” or “For this chat, start with the answer and draw complex cases.” Say “Exit diagram mode” to stop. Simple questions can get a one-line answer.

## What to check

A map reflects the evidence supplied. Watch for a missing exception, an ambiguous requirement or a suspected cause drawn as fact. The skill uses the current conversation. It needs no background process or external drawing service. Text arrows work without additional software. Inline Mermaid depends on the host. The optional renderer supports a chain, one binary fork with an optional join, or two columns. PNG capture needs a browser.

[See the noon cutoff flip](../checks/README.md#one-minute) · [Skill instructions](../../skills/answer-map/SKILL.md) · [Checks and limitations](tests/README.md) · [Share a redacted example](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

By [PhunsukhWangdu](https://github.com/PhunsukhWangdu) · [Star Sidelight](https://github.com/PhunsukhWangdu/sidelight) · Public preview, no license selected.
