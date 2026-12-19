![Sidelight · Skill Radar, Weave, Sketch and Primer](assets/header.svg)

[Skill Radar](#skill-radar)　·　[Weave](#weave)　·　[Sketch](#sketch)　·　[Primer](#primer)　·　[Folio](#folio)　·　[See how Weave turns notes into an article](https://phunsukhwangdu.github.io/sidelight/weave/)　·　[Install Weave locally](docs/weave/README.md#install)

## Skill Radar

**Find the right skill without remembering its name.** Install once for Codex. When the work changes, Radar can suggest one skill already available in the chat and explain why it helps. Routine edits stay quiet.

[Install](#try-it)　·　[15-second video](https://github.com/PhunsukhWangdu/sidelight/raw/refs/heads/main/assets/skill-radar.mp4)　·　[中文指南](README.zh-CN.md)　·　[Share feedback](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

![Skill Radar v0.2 demo. One install covers two projects. A reproducible checkout bug gets a testing suggestion. A rename gets none.](assets/skill-radar.gif)

*The two project checks use real Codex inputs. The conversation illustrates a chat with `$tdd` installed.*

## Try it

Run this once from any directory with Node.js 18+, npm and Git. The [installer](bin/skill-radar.cjs) has no runtime package dependencies.

```sh
npx github:PhunsukhWangdu/sidelight install
```

**Start a new Codex chat in any project** that uses the same Codex home. No activation prompt is needed. A suggestion never runs another skill on its own. Project instructions, available skills and model judgment affect when you see one.

To check the fit right away, ask in a new chat.

```text
$skill-radar Double-clicking Pay reliably creates two orders. Which available skill would help next?
```

With a testing skill available, Radar might suggest capturing the double click in a failing test. Try a routine rename next. Expect no repeat suggestion.

## Pause, resume or remove

| Command | Effect |
| --- | --- |
| `npx github:PhunsukhWangdu/sidelight status` | Check the active rule and skill ownership. |
| `npx github:PhunsukhWangdu/sidelight off` | Pause global reminders. Keep `$skill-radar` available on request. |
| `npx github:PhunsukhWangdu/sidelight on` | Resume global reminders. |
| `npx github:PhunsukhWangdu/sidelight uninstall` | Remove the managed rule, state and unchanged files installed by Radar. |

Changes apply to **new chats**. In an open chat, say “Pause skill reminders” or “Resume skill reminders” to affect only that conversation.

<details>
<summary>What changes on disk?</summary>

The CLI uses `$CODEX_HOME` or `~/.codex`. It adds one marked section to the active global `AGENTS.md` or a nonempty `AGENTS.override.md`, installs the [skill](skills/skill-radar/SKILL.md) under `skills/skill-radar/` when needed, and records ownership in `skill-radar.json`. No project files change. Install separately for each device or Codex home.

Radar uses the context already available to Codex. It adds no background service, chat history search, prompt logs or telemetry. Running npx may contact GitHub and npm. From a local clone, use `node bin/skill-radar.cjs off` or another command above without npx.

If the managed rule was edited, the CLI stops so you can review it. Keep personal instructions outside the markers. If status reports `SHADOWED`, a different global file now takes priority. Uninstall and install again to use the active file.
</details>

<details>
<summary>Already have v0.1 or a custom copy?</summary>

Installing the skill alone through `skills add` or Skill Installer enables manual use. Run the command under [Try it](#try-it) for global reminders. Existing personal copies in the Codex or shared `~/.agents/skills` directory stay in place. Remove a duplicate project copy with its original installer if needed.

If an earlier global rule already exists, inspect and back up the text between `<!-- skill-radar:start -->` and `<!-- skill-radar:end -->`. Only use `npx github:PhunsukhWangdu/sidelight install --adopt` to **replace** that block. Uninstalling removes the replacement and does not restore the old text.
</details>

<details>
<summary>Verify the behavior locally</summary>

Run `npm test` in a clone. With a Codex CLI that supports `codex debug prompt-input`, run the full suite from a POSIX shell.

```sh
RADAR_TEST_CODEX=1 node --test test/lifecycle.test.cjs
```

The integration test checks the actual instructions and skill list in two temporary projects after install, pause, resume and uninstall. It makes no model calls. The test verifies what Codex loads. The exact wording of an answer may vary.
</details>

## Weave

**Turn a week of scattered notes into an article.** Paste a message into Codex today and add what you tried tomorrow. When you’re ready, tell Weave who you’re writing for. You can return to the same topic in another chat and ask it to update just one paragraph.

[See three notes become a guide for parents](https://phunsukhwangdu.github.io/sidelight/weave/#start)　·　[Install Weave](docs/weave/README.md#install)　·　[中文](docs/weave/README.zh-CN.md)

Try this in a new Codex chat after installing Weave.

```text
$weave-notes Turn these notes into a short guide for parents visiting the lake for the first time. The south gate is closest to the station. There are three flights of stairs on that route. The east gate takes five minutes longer but the path is flat.
```

Weave keeps notes under `~/.weave-notes/` by default. The installer leaves existing skills and reminder rules alone.

<details>
<summary>Longer example · Writing a beginner’s guide to Codex skill reminders</summary>

Seven notes include an early guess, two measurements and a correction. [Read the article](examples/weave/article.en.md) or [check its sources](https://phunsukhwangdu.github.io/sidelight/weave/#example).

![A simulated edit traces a claim back to the original notes and restores a missing sentence.](assets/weave/weave.gif)
</details>

## Sketch

**Too much text. Where’s the decision?** Ask `$answer-map` for one sentence and a numbered diagram. Change step ③ from “above 1%” to “at least 1%” and watch the recommendation flip.

[Try the correction](https://phunsukhwangdu.github.io/sidelight/sketch/)　·　[Install Sketch](examples/sketch/README.md#install)　·　[Does turning off Radar save context?](examples/sketch/README.md#change-one-step)　·　[中文](examples/sketch/README.zh-CN.md)

[![Sketch changes a rollout decision from expand to pause after a correction to step 3. Simulated interaction.](examples/sketch/media/sketch.gif)](https://phunsukhwangdu.github.io/sidelight/sketch/)

## Primer

**Your inbox freezes. Could a second tap bring the blue dot back?** Use `$write-primer` to turn a technical draft into an article for newcomers. Read it once. Can you predict what happens with two volume buttons?

[Try both buttons](https://phunsukhwangdu.github.io/sidelight/primer/)　·　[Read the rewrite](examples/primer/articles/read.md)　·　[Compare the synthetic draft](examples/primer/articles/before.md)　·　[Install Primer](examples/primer/README.md#install)　·　[中文](examples/primer/README.zh-CN.md)

[![A synthetic definition becomes two taps on an unread message, then a new question about volume.](docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/)

## Folio

**Put the picture where the question starts.** Give `$layout-article` a finished draft. Switch between three editions of one short article. The wording stays the same. A single diagram shows where two clicks lead.

[Read the article](https://phunsukhwangdu.github.io/sidelight/folio/read.html)　·　[Compare editions](https://phunsukhwangdu.github.io/sidelight/folio/#compare)　·　[Install Folio](docs/folio/README.md#install)　·　[22-second demo](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.mp4)

## More from Sidelight

| Skill | When to use it |
| --- | --- |
| [Paired Cases](skills/paired-cases/SKILL.md) | Compare two inputs that differ by one fact to expose a subtle rule change. [Worked example](examples/queue.md#one-job-two-decisions) |
| [First Run Review](skills/first-run-review/SKILL.md) | Find the first step in a quickstart that assumes the author's setup. |

**Public preview** · No license has been selected. [Report a helpful suggestion, a miss or an interruption](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose) with one anonymized example. Omit private code and full chats.
