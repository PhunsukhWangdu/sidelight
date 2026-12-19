# Folio

[简体中文](README.zh-CN.md) · [Read the finished article](https://phunsukhwangdu.github.io/sidelight/folio/read.html) · [Compare three editions](https://phunsukhwangdu.github.io/sidelight/folio/#compare) · [Get the sample ZIP](https://phunsukhwangdu.github.io/sidelight/folio/samples/mail.en.zip)

**Put the picture where the question starts.** In this synthetic example, both buttons mark an unread email as read. Tap again. Only one undoes the first click. What happens if each click sends a notification?

[![Watch a draft turn into an illustrated mobile article. Synthetic example.](media/folio.gif)](https://phunsukhwangdu.github.io/sidelight/folio/#demo)

[Watch the 22-second demo](https://phunsukhwangdu.github.io/sidelight/folio/#demo) · [English MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.mp4) · [中文 MP4](https://phunsukhwangdu.github.io/sidelight/folio/media/folio.zh-CN.mp4) · [Original draft](../../examples/folio/mail.en.md) · [GitHub edition](../../examples/folio/github/en/article.md)

## Install

Use Git, Node.js 18+ and npm in a directory without an existing `sidelight` folder.

```sh
git clone --depth 1 https://github.com/PhunsukhWangdu/sidelight.git && node sidelight/bin/install-folio.cjs
```

Already have a current clone? Run `node bin/install-folio.cjs` at its root. The [installer](../../bin/install-folio.cjs) downloads the locked rendering dependencies once with npm scripts disabled. It adds only `skills/layout-article` under `$CODEX_HOME` (default `~/.codex`), stops at an existing copy and leaves global instructions alone. No other Sidelight skill is required.

Start a new Codex chat. Paste this and your draft, or attach a text or Markdown file.

```text
$layout-article Lay out this draft for mobile. Keep my words and their order. Wherever a reader might stall, make a picture that answers the question and place it there. Give me the finished article.
```

## Open the edition

- Open `reader.html` on its own, or extract `folio.zip` and open `index.html`. The interactive email demo adds tap controls. The offline edition uses a static comparison that shows every state at once.
- Edit `article.md` with its local images for GitHub. The ZIP also carries the original, editable diagrams, a reusable plan and `figures.md` with placement, purpose, source and build status. Keep personal editions private until reviewed.
- For WeChat, use **Copy article** in `wechat.html`, re-upload the pictures and check the result in the editor. The included test covers the browser selection. Pasting into WeChat remains unverified.
- Ask for a different layout or a change to one figure. Keep the original and the previous edition. Folio reuses unchanged drawings, carries over `overrides.css` and stops when it detects direct edits to the previous article.

The [skill](../../skills/layout-article/SKILL.md) reads the draft and chooses a tutorial, essay or story layout. It decides which pictures earn their place. The [local renderer](../../skills/layout-article/references/build.md) applies that plan without sending your draft to a server. Scene illustrations can use an available image tool with a generic brief. Missing evidence stays missing. A notice may need no pictures.

[Try six more synthetic drafts](../../examples/folio/README.md) · [Check the tests](../../examples/folio/checks.md) · [Send feedback](https://github.com/PhunsukhWangdu/sidelight/issues/new?title=Folio%20feedback)

Which picture helped? Which would you cut? How many edits did you still need? Would you use Folio again? Please share only an anonymized description. Keep private drafts out of issues.
