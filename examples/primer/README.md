# Primer

**Your inbox freezes. If the first tap worked, could the second bring the blue dot back?**

[Try both buttons](https://phunsukhwangdu.github.io/sidelight/primer/)　·　[Read the article](articles/read.md)　·　[Watch 24 seconds](https://phunsukhwangdu.github.io/sidelight/primer/#film)　·　[中文](README.zh-CN.md)

[![Primer starts with an equation, compares two buttons on the same unread message, then asks you to predict two volume changes. Synthetic example.](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/)

`$write-primer` is a standalone writing skill for Codex. Bring a question or a specialist draft. Pick a reader. The test comes after the article ends. **Can the reader work out a new case and say when the answer changes?**

## One edit that matters

The [synthetic draft](articles/before.md) says a lit elevator button proves the system swallowed a duplicate request. A light tells you very little about how many requests ran. The [rewrite](articles/read.md) lets both taps go through. A single dot disappears, yet a colleague gets two notifications. Now the reader has a reason to ask which effects count.

| Try it | Look for |
| --- | --- |
| [Predict the next tap](https://phunsukhwangdu.github.io/sidelight/primer/#read) | Could two buttons end at 30 and still behave differently? |
| [Switch to bus passengers](articles/bus.zh-CN.md) · Chinese | Who gets a vote in an average? Try the restaurant puzzle. |
| [Inspect the evidence](../../skills/write-primer/references/methods.md) · Chinese | Separate research, standards, writing exercises and editorial choices. |

The interface is hypothetical. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) covers HTTP methods. It does not establish how a particular inbox handles a retry.

## Install

[Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip) and unzip it, or use a clone. From its root with Node.js 18+, pass the absolute path of **one existing project**. Replace the sample path.

```sh
node examples/primer/tools/install.cjs "/absolute/path/to/project"
```

Start a **new Codex chat in that project**. No npm packages, global changes or other Sidelight skills are needed. The installer copies [four skill files](../../skills/write-primer) into `.agents/skills/write-primer/` there. An existing destination stops the install. For a manual install, copy that folder to the same location in your project. To remove it, move just that copy outside the skills directory. Save any edits before replacing a copy.

```text
$write-primer Why does the average passenger ride a bus that's busier than the average bus?
```

```text
$write-primer Rewrite this guide for a first-time user. Keep paragraph three verbatim. Give each step a visible check. [Paste your draft.]
```

By default you get an article and necessary sources. Ask for a test, a second audience or a new example where you got stuck. Check claims before publishing. A fluent explanation can still miss a condition.

## What was checked

[Six trial inputs and a failed draft](tests/runs.zh-CN.md) · [Local verification](tests/verification.md) · [Skill instructions](../../skills/write-primer/SKILL.md)

The author checked the examples and used independent model reviews. The first draft left out a limit. A revised passage and a new question address it. **No human reader results yet.** A five-reader pilot is prepared in Chinese. Small samples can help locate confusing passages.

For offline use, open `docs/primer/index.html` in the checkout. The pages use local assets and make no tracking requests. Public preview by [PhunsukhWangdu](https://github.com/PhunsukhWangdu). No license has been selected.
