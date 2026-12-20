# Primer

Primer turns a difficult topic or a technical draft into a beginner’s guide with examples and a question to check understanding.

**Example** · What happens when you tap an email button twice?

[Try both buttons](https://phunsukhwangdu.github.io/sidelight/primer/)　·　[Read the article](articles/read.md)　·　[Watch 24 seconds](https://phunsukhwangdu.github.io/sidelight/primer/#film)　·　[中文](README.zh-CN.md)

[![Primer starts with an equation, compares two buttons on the same unread message, then asks you to predict two volume changes. Synthetic example.](../../docs/primer/media/primer.gif)](https://phunsukhwangdu.github.io/sidelight/primer/)

`$write-primer` is a standalone writing skill for Codex. Bring a question or a specialist draft. Pick a reader. The test comes after the article ends. **Can the reader work out a new case and say when the answer changes?**

## One edit that matters

The [synthetic draft](articles/before.md) says a lit elevator button proves the system swallowed a duplicate request. A light tells you very little about how many requests ran. The [rewrite](articles/read.md) lets both taps go through. A single dot disappears, yet a colleague gets two notifications. Now the reader has a reason to ask which effects count.

| Try it | Look for |
| --- | --- |
| [Predict the next tap](https://phunsukhwangdu.github.io/sidelight/primer/#read) | Could two buttons end at 30 and still behave differently? |
| [Test a lunch deadline](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.html) | Which minute makes the sign and the app disagree? |
| [Switch to bus passengers](articles/bus.zh-CN.md) · Chinese | Who gets a vote in an average? Try the restaurant puzzle. |
| [Inspect the evidence](../../skills/write-primer/references/methods.md) · Chinese | Separate research, standards, writing exercises and editorial choices. |

The interface is hypothetical. [RFC 9110 §9.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) covers HTTP methods. It does not establish how a particular inbox handles a retry.

## Install

For all your projects, [download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), unzip it and open a terminal in `sidelight-main`. A current clone works too. With Node.js 18+ run this once.

```sh
node bin/skill.cjs install write-primer
```

This adds Primer to your Codex home. From the same folder, `node bin/skill.cjs status write-primer` checks it and `node bin/skill.cjs uninstall write-primer` takes it off the skill list.

<details>
<summary>Only need Primer in one project?</summary>

Skip the command above. From the Sidelight root, run `node examples/primer/tools/install.cjs "/absolute/path/to/project"` with the full path to an existing project. This copies [four files](../../skills/write-primer) into its `.agents/skills/write-primer/` folder, stopping at an existing copy. To remove this local installation, move just that copy outside the skills directory.

</details>

Start a **new Codex chat** in the project and try one message at a time.

```text
$write-primer Two buses carry 10 and 30 people. Everyone rides the entire route. Why does the average bus carry 20 people, while the average rider counts 25 people on board including themselves? Explain it to a child and give them a new case to solve.
```

Look for two votes in the calculation by bus and forty votes in the riders’ calculation. Ask what happens when both buses have 20 riders.

```text
$write-primer Rewrite this guide for a first-time user. Keep paragraph three verbatim. Give each step a visible check. [Paste your draft.]
```

By default you get an article and necessary sources. Ask for a test, a second audience or a new example where you got stuck. Check claims before publishing. A fluent explanation can still miss a condition.

## What was checked

[Six trial inputs and a failed draft](tests/runs.zh-CN.md) · [Local verification](tests/verification.md) · [Skill instructions](../../skills/write-primer/SKILL.md)

The author checked the examples and used independent model reviews. The first draft left out a limit. A revised passage and a new question address it. **No human reader results yet.** A five-reader pilot is prepared in Chinese. Small samples can help locate confusing passages.

For offline use, open `docs/primer/index.html` in the checkout. The pages use local assets and make no tracking requests. Public preview by [PhunsukhWangdu](https://github.com/PhunsukhWangdu). No license has been selected.
