![Sidelight · AI skills](assets/header.svg)

Sidelight is a collection of AI skills. Install them individually to find useful skills, make decisions, explain technical ideas, write articles or check your work.

[Interactive gallery](https://phunsukhwangdu.github.io/sidelight/) · [简体中文](README.zh-CN.md) · [Compare tools on one question](examples/checks/README.md#one-minute) · [Report a rough edge](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose)

| Skill | What it does | Install |
| --- | --- | --- |
| **[Skill Radar](https://phunsukhwangdu.github.io/sidelight/radar/)** | Suggests one installed skill when it fits your current task and explains why in a single sentence. | [`skill-radar`](#try-it) |
| **[Sketch](https://phunsukhwangdu.github.io/sidelight/sketch/)** | Condenses a long AI answer into a recommendation and a numbered diagram you can correct step by step. | [`answer-map`](examples/sketch/README.md#install) |
| **[Trace](https://phunsukhwangdu.github.io/sidelight/trace/)** | Explains how a technical concept works with a diagram, a short video or an interactive walkthrough. | [`trace-concept`](docs/trace/README.md#install) |
| **[Weave](https://phunsukhwangdu.github.io/sidelight/weave/)** | Organizes notes and chat excerpts you save into an article you can trace back to its sources. | [`weave-notes`](docs/weave/README.md#install) |
| **[Primer](https://phunsukhwangdu.github.io/sidelight/primer/)** | Turns scattered notes and rough drafts into a clear article that walks a newcomer through a difficult idea. | [`write-primer`](skills/write-primer/README.md#install) |
| **[Plain](skills/plain-edit/SKILL.md)** | Edits Chinese drafts to remove filler and formulaic phrasing while keeping the author’s voice and meaning. | [`plain-edit`](#install-one-skill) |
| **[Folio](https://phunsukhwangdu.github.io/sidelight/folio/)** | Adds diagrams where readers need them and formats your article for mobile and GitHub without external links. | [`layout-article`](docs/folio/README.md#install) |

## Two smaller checks

- [Paired Cases](examples/checks/README.md#paired-cases) · Change one fact and test which version of a rule holds.
- [First Run Review](examples/checks/README.md#first-run-review) · Find the first quickstart step a new user cannot complete.

## Install one skill

These commands install skills for Codex. For other tools, check the individual skill’s requirements first.

For **Skill Radar**, [use its dedicated installer](#try-it). For the other skills, use a current Node.js LTS and Git. For example, to install Trace across your Codex projects, run this in a folder without a `sidelight` subfolder.

```sh
git clone --depth 1 https://github.com/PhunsukhWangdu/sidelight.git
cd sidelight
node bin/skill.cjs install trace-concept
```

Already have a current checkout? Run just the last line at its root. For Sketch, Weave, Primer, Plain or Folio, replace `trace-concept` with one name from the Install column. Start a **new Codex chat** and type the skill name with `$`.

```text
$trace-concept Two people like a post. How could 10 become 11? Make a diagram and a replay I can open offline.
```

Expect a diagram and an HTML walkthrough. [See the result](https://phunsukhwangdu.github.io/sidelight/trace/likes-en.html). In the checkout, `node bin/skill.cjs list` shows all names. Use `node bin/skill.cjs status trace-concept` or `node bin/skill.cjs uninstall trace-concept`.

Skills go under `$CODEX_HOME/skills` (default `~/.codex/skills`). Existing copies are preserved. Removal backs up managed copies under `sidelight-installs`. Only **Skill Radar** uses its own lifecycle below and edits global instructions. Folio downloads locked dependencies via npm. Trace video export needs [optional tools](docs/trace/README.md#add-png-or-video).

## Skill Radar

Skill Radar suggests one installed skill when it fits your current task and explains why in a single sentence.

[Explore Skill Radar](https://phunsukhwangdu.github.io/sidelight/radar/) · [Install](#try-it) · [Pause, resume or remove](#pause-resume-or-remove)

[![Skill Radar · A skill suggestion for a reproducible bug and silence during a rename](assets/skill-radar.gif)](https://phunsukhwangdu.github.io/sidelight/radar/)

*The two project checks use real Codex inputs. The conversation illustrates a chat with $tdd installed.*

## Sketch

Sketch condenses a long AI answer into a recommendation and a numbered diagram you can correct step by step.

[Explore Sketch](https://phunsukhwangdu.github.io/sidelight/sketch/) · [Install](examples/sketch/README.md#install)

[![Sketch · Revising one condition changes a rollout decision](examples/sketch/media/sketch.gif)](https://phunsukhwangdu.github.io/sidelight/sketch/)

## Trace

Trace explains how a technical concept works with a diagram, a short video or an interactive walkthrough.

[Explore Trace](https://phunsukhwangdu.github.io/sidelight/trace/) · [Install](docs/trace/README.md#install) · [English video](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-en.mp4) · [中文视频](https://phunsukhwangdu.github.io/sidelight/trace/media/lesson-zh.mp4)

[![Trace · Replaying two memory configurations side by side](docs/trace/media/trace.gif)](https://phunsukhwangdu.github.io/sidelight/trace/)

## Weave

Weave organizes notes and chat excerpts you save into an article you can trace back to its sources.

[Explore Weave](https://phunsukhwangdu.github.io/sidelight/weave/) · [Install](docs/weave/README.md#install)

[![Weave · Checking a draft against the original notes](assets/weave/weave.gif)](https://phunsukhwangdu.github.io/sidelight/weave/)

<details>
<summary>Try a sample prompt</summary>

```text
$weave-notes Turn these notes into a short guide for parents visiting the lake for the first time. The south gate is closest to the station. There are three flights of stairs on that route. The east gate takes five minutes longer but the path is flat.
```

Weave keeps notes under `~/.weave-notes/` by default. The installer leaves existing skills and reminder rules alone.

</details>

<details>
<summary>Longer example · Writing a beginner’s guide to Codex skill reminders</summary>

Seven notes include an early guess, two measurements and a correction. [Read the article](examples/weave/article.en.md) or [check its sources](https://phunsukhwangdu.github.io/sidelight/weave/#example).

</details>

## Primer

Primer turns scattered notes and rough drafts into a clear article that walks a newcomer through a difficult idea.

[Explore Primer](https://phunsukhwangdu.github.io/sidelight/primer/) · [Watch the 30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [Install](skills/write-primer/README.md#install)

[![Primer · From scattered notes to a clear article for beginners](docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/#film)

## Folio

Folio adds diagrams where readers need them and formats your article for mobile and GitHub without external links. Articles with at least three second-level headings get a plain-text table of contents. The ZIP keeps your original draft in a separate file.

[Explore Folio](https://phunsukhwangdu.github.io/sidelight/folio/) · [Install](docs/folio/README.md#install) · [Compare editions](https://phunsukhwangdu.github.io/sidelight/folio/#compare)

[![Folio · Turning a draft into an illustrated mobile article](docs/folio/media/folio.gif)](https://phunsukhwangdu.github.io/sidelight/folio/)

## Try it

Install **Skill Radar** once for all Codex projects.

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

Public preview. No project-wide license has been selected. Adaptations of pstack retain their MIT notices. [Share a small, anonymized example](https://github.com/PhunsukhWangdu/sidelight/issues/new/choose) if a skill misses the mark.
