# Folio

Folio formats a finished article for mobile, GitHub and WeChat, adding diagrams while preserving your wording.

[简体中文](README.zh-CN.md) · [Read the finished article](https://phunsukhwangdu.github.io/sidelight/folio/read.html) · [Compare three editions](https://phunsukhwangdu.github.io/sidelight/folio/#compare) · [Get the sample ZIP](https://phunsukhwangdu.github.io/sidelight/folio/samples/mail.en.zip)

[![Watch a draft turn into an illustrated mobile article. Synthetic example.](media/folio.gif)](https://phunsukhwangdu.github.io/sidelight/folio/#demo)

[Watch the 22-second demo](https://phunsukhwangdu.github.io/sidelight/folio/#demo) · [English MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.mp4) · [中文 MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.zh-CN.mp4) · [Original draft](../../examples/folio/mail.en.md) · [GitHub edition](../../examples/folio/github/en/article.md)

## Install

Use Node.js 18.3+ and npm. [Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. Run this once for all your projects.

```sh
node bin/skill.cjs install layout-article
```

The [shared installer](../../bin/skill.cjs) calls the [Folio setup](../../bin/install-folio.cjs) to fetch the locked rendering dependencies with npm scripts disabled. It installs Folio under `$CODEX_HOME/skills` (default `~/.codex/skills`), stops at an existing copy and leaves reminder rules alone. No other skill is required.

From the same folder, `node bin/skill.cjs status layout-article` checks the installation and `node bin/skill.cjs uninstall layout-article` removes this managed copy from Codex. For an older copy installed with `node bin/install-folio.cjs`, move the skill folder outside the skills directory after saving edits.

Start a new Codex chat. Paste this and your draft, or attach a text or Markdown file.

```text
$layout-article Lay out this draft for mobile. Keep my words and their order. Wherever a reader might stall, make a picture that answers the question and place it there. Give me the finished article.
```

## Draw from JSON

[One example plan](../../examples/folio/templates.json) shows six templates for dialogue, route alternatives, vertical slices, repeated checks, handoffs and inverted priorities. Supply the content once to export editable SVG and 1260px PNG pairs.

![The same conversation and route rendered with press, journal and blueprint themes.](media/themes.png)

Tutorials default to `blueprint`, essays to `journal` and stories to `press`. Choose a different `theme` and brand `accent` for the audience. The route metaphor can also change from a mountain to a trail or a circuit. See the [template fields](../../skills/layout-article/references/templates.md).

### Run in another agent or a terminal

The installer above and the `$layout-article` shortcut target Codex. Any agent with filesystem and Node.js access can run the following from the repository root. Run npm once, then use a new output folder for each plan. Install suitable fonts for the article language.

```sh
npm ci --prefix skills/layout-article/scripts --ignore-scripts --no-audit --no-fund
node skills/layout-article/scripts/folio.cjs draw examples/folio/templates.json figures-01 --theme journal
```

Diagrams run locally without API keys or ImageGen. For illustrated scenes, use your own files or an optional image tool in your host. For a full article, add IDs, placement, alt text and captions and run [build](../../skills/layout-article/references/build.md).

## Open the edition

- Open `reader.html` on its own, or extract `folio.zip` and open `index.html`. The interactive email demo adds tap controls. The offline edition uses a static comparison that shows every state at once.
- Edit `article.md` with its local images for GitHub. The ZIP also carries the original, editable diagrams, a reusable plan and `figures.md` with placement, purpose, source and build status. Keep personal editions private until reviewed.
- For WeChat, use **Copy article** in `wechat.html`, re-upload the pictures and check the result in the editor. The included test covers the browser selection. Pasting into WeChat remains unverified.
- Ask for a different layout or a change to one figure. Keep the original and the previous edition. Folio reuses unchanged drawings, carries over `overrides.css` and stops when it detects direct edits to the previous article.

The [skill](../../skills/layout-article/SKILL.md) reads the draft and chooses a tutorial, essay or story layout. It decides which pictures earn their place. The [local renderer](../../skills/layout-article/references/build.md) applies that plan without sending your draft to a server. Scene illustrations can use an available image tool with a generic brief. Missing evidence stays missing. A notice may need no pictures.

[See a lunch cutoff in three rows](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.html) · [Try six more synthetic drafts](../../examples/folio/README.md) · [Check the tests](../../examples/folio/checks.md) · [Send feedback](https://github.com/PhunsukhWangdu/sidelight/issues/new?title=Folio%20feedback)

Which picture helped? Which would you cut? How many edits did you still need? Would you use Folio again? Please share only an anonymized description. Keep private drafts out of issues.
