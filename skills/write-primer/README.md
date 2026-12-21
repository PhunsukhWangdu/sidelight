# Primer

Primer turns scattered notes and rough drafts into a clear article that walks a newcomer through a difficult idea.

[Watch the 30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [Install](#install) · [中文](README.zh-CN.md)

Select Primer in your AI assistant. Paste your material and say who the article is for.

> Turn these notes into an article for beginners. Start with the main question, then explain why it matters and what to do.

[![Primer · From scattered notes to a clear article for beginners](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/#film)

Primer finds a central question, combines overlapping ideas and builds an explanation in the order the reader needs. The output is a complete article.

## Install

[Star Sidelight on GitHub](https://github.com/PhunsukhWangdu/sidelight)

Primer’s skill ID is `write-primer`. This folder contains the [writing instructions](SKILL.md) and [references](references/). For other tools that accept SKILL.md folders, follow the host’s import instructions and keep the folder intact. Compatibility outside Codex has not been verified.

### Codex · tested installer

For all your projects, [download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. With Node.js 18+ run this once.

```sh
node bin/skill.cjs install write-primer
```

This adds Primer to your Codex home. From the same folder, `node bin/skill.cjs status write-primer` checks it and `node bin/skill.cjs uninstall write-primer` takes it off the skill list.

<details>
<summary>Only need Primer in one project?</summary>

Skip the command above. From the Sidelight root, run `node tools/primer/install.cjs "/absolute/path/to/project"` with the full path to an existing project. This copies the skill instructions, interface metadata, registered methods and reader checks into its `.agents/skills/write-primer/` folder, stopping at an existing copy. To remove this local installation, move just that copy outside the skills directory.

</details>

Start a new chat with `$write-primer`. Paste your material and say who the readers are and what they should understand. Flag any wording to preserve or details that still need verification.

Primer returns an article with the sources it needs. If a passage is confusing, point to it and ask Primer to revisit the original material.

## Describe the reader and the task

Tell Primer what the reader already knows and what they should understand or do next. Primer works out the explanation in everyday language before drafting. Technical explainers combine [general writing guidance](references/methods.md) with [technical guidance](references/methods-technical.md). How-to guides follow the task and its observable results. You can still request a particular method. All drafts use the [same reader review](references/reader-check.md). [Plain](../plain-edit/SKILL.md) is an optional Chinese editor.

To add a method, put a file named `references/methods-<slug>.md` beside the other methods. Use lowercase letters, digits and hyphens. Link it in the method list in [SKILL.md](SKILL.md) and describe when to use it. Both installers include linked methods. Update existing copies separately, preserving local preferences.

[Writing instructions](SKILL.md) · [How to use Primer](https://phunsukhwangdu.github.io/sidelight/primer/#use)

Public preview. No human reader study yet. The [technical writing translation](references/methods-technical.md) retains the original MIT notice. No license has been selected for the remaining content. Open `docs/primer/index.html` to browse offline.
