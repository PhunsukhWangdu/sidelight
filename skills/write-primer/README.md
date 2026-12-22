# Primer

Primer turns scattered notes and rough drafts into a clear, in-depth article for peers and serious readers.

[Watch the 30s demo](https://phunsukhwangdu.github.io/sidelight/primer/#film) · [Install](#install) · [中文](README.zh-CN.md)

Select Primer in your AI assistant. Paste your material and say who the article is for.

> Turn these notes into an article for developers who already use the tool but haven't studied the underlying principles. Explain why it's designed this way and how to choose when conditions change.

[![Primer · From scattered notes to a clear article for beginners](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/#film)

Primer finds a central question, combines overlapping ideas and builds an explanation in the order the reader needs. The output is a complete article with the evidence and trade-offs intact.

## Install

[Star Sidelight on GitHub](https://github.com/PhunsukhWangdu/sidelight)

Primer's skill ID is `write-primer`. This folder contains the [writing instructions](SKILL.md) and [references](references/). For other tools that accept SKILL.md folders, follow the host's import instructions and keep the folder intact. Compatibility outside Codex has not been verified.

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

## Modular References (v2.1)

Primer v2.1 uses a modular reference architecture:

| Reference | Purpose |
|-----------|---------|
| [common.md](references/common.md) | Universal methodology: narrative spines, source preservation, natural transitions, terminology handling |
| [ai-tech.md](references/ai-tech.md) | AI & engineering popular-science methodology |
| [finance.md](references/finance.md) | Finance & macro popular-science methodology |
| [review.md](references/review.md) | Three-gate pre-delivery checklist |

The workflow loads `common.md` for every article, adds the domain-specific method (`ai-tech.md` or `finance.md`) when applicable, and runs the `review.md` checklist before delivery.

### Optional Local Author Style

For personal writing preferences, create an `author.local.md` file in the same directory as the skill. This file is loaded when writing for the user and skipped when ghostwriting for others. **Do not commit personal style files to version control.**

[Writing instructions](SKILL.md) · [How to use Primer](https://phunsukhwangdu.github.io/sidelight/primer/#use)

Public preview. No human reader study yet. No license has been selected for the content. Open `docs/primer/index.html` to browse offline.
