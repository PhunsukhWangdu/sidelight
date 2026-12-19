# Two quick checks before you ship

[中文](README.zh-CN.md) · [Sidelight](../../README.md)

**Does “by noon” include 12:00?** Ask [Paired Cases](#paired-cases) to expose a wrong decision with two examples. If a teammate cannot even run the example, use [First Run Review](#first-run-review) to find the first broken instruction.

Both work independently. For either one, use Codex and Node.js 18+. [Download Sidelight](https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip), extract it and open the `sidelight-main` folder in your terminal. A current clone works too.

## Paired Cases

Install once for this Codex home.

```sh
node bin/skill.cjs install paired-cases
```

Start a new Codex chat and paste this fictional policy.

```text
$paired-cases Our lunch desk gives same-day pickup to orders placed at or before noon. The app checks “before noon”. All other orders wait until tomorrow. Show two cases one minute apart. Keep everything else fixed. Predict the results without changing code.
```

**Look for the exact minute when the app gets it wrong.** Both orders use the same day, the same desk clock and available stock.

| Order time | Written rule | App shortcut |
| --- | --- | --- |
| 11:59 | Today | Today |
| 12:00 | Today | Tomorrow |

An order at 12:01 would miss the bug. Both answers would be “tomorrow”. To check the two predictions, run the [local example](pickup.cjs) from the Sidelight root.

```sh
node examples/checks/pickup.cjs 11:59
node examples/checks/pickup.cjs 12:00
```

Try your own case by replacing the desk policy with a rule and a competing interpretation. If the policy just says “by noon” and the team disagrees, first decide whether noon counts. A test cannot settle an undefined requirement.

[Skill instructions](../../skills/paired-cases/SKILL.md) · [Another pair about a job queue](../queue.md#one-job-two-decisions)

## First Run Review

Install once for this Codex home.

```sh
node bin/skill.cjs install first-run-review
```

Start a new Codex chat **in the Sidelight root**. The guide inside this prompt has one intentional mistake.

```text
$first-run-review A new reader has Node.js 18+ and opens the Sidelight root. Our draft quickstart says “cd examples/checks, then node examples/checks/pickup.cjs 12:00”. They should see the two pickup decisions. Walk through the guide, point out the first obstacle and give the smallest correction. Don't edit files.
```

**Look for a repeated folder name.** After changing directory, the second command looks for `examples/checks/examples/checks/pickup.cjs`. From the root, skip the directory change and run just this command.

```sh
node examples/checks/pickup.cjs 12:00
```

You should see `12:00 · rule today · shortcut tomorrow`. For your own project, supply its getting-started guide and say what the reader should see. The skill distinguishes a walkthrough from a command it actually ran.

[Skill instructions](../../skills/first-run-review/SKILL.md)

## One minute

[Switch the pickup rule](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon-trace.html) · [Read the illustrated explanation](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.html) · [中文成稿](https://phunsukhwangdu.github.io/sidelight/folio/samples/noon.zh-CN.html)

What should change on screen when someone corrects a single word? These two maps were rendered by Sketch from the lunch example. The order stays at noon. Look at step ② and follow the marked branch.

| Sign | App |
| --- | --- |
| ![At or before noon includes 12:00. Pickup today.](sign.png) | ![Before noon excludes 12:00. Pickup tomorrow.](app.png) |

Select **Reveal**, then switch between “At or before noon” and “Before noon”. Watch where the second order goes. The [walkthrough source](walkthrough.cjs) uses the same decision as the terminal example.

To try the same example, choose **one** prompt for the skill you have. Each works on its own.

```text
$trace-concept Orders arrive at 11:59, noon and 12:01. Orders at or before noon are ready today. Others wait until tomorrow. Make an interactive walkthrough. Pause at noon, then change only the rule to “before noon”. Which order moves?
```

```text
$answer-map I ordered at noon. Orders at or before noon are ready today. All others wait until tomorrow. Draw the decision. Now change step ② to “before noon”. Show both maps.
```

```text
$weave-notes Keep three separate notes under “Lunch”. The sign says at or before noon. The app says before noon. Both use the same clock and count whole minutes. Explain where they disagree and link each claim to a note.
```

```text
$write-primer Explain “at or before” versus “before” to a new cashier with the lunch deadline at noon. Show why checking 11:59 and 12:01 could miss a mistake. Finish with a library due date for the reader to try.
```

```text
$layout-article Keep the wording below. Add one comparison where the rule changes. Give me a mobile edition.

Can I get lunch today?

The sign accepts orders at or before 12:00. The app accepts orders before 12:00. Both use the same clock. Other orders wait until tomorrow.

Check 11:59, 12:00 and 12:01. Which order gets two different answers?
```

**Check the result.** At noon only the sign says today. The article should keep both rules and the common clock. The illustration should show all three times. From a checkout, `node --test test/checks.test.cjs` checks the sample decisions across all 1,440 minutes and reruns the path correction. It does not grade model responses.

## Check or remove

From the Sidelight root, run `node bin/skill.cjs status paired-cases` or `node bin/skill.cjs uninstall paired-cases`. Substitute `first-run-review` for the second skill. Use a new chat to see a change. These commands manage copies installed by the shared installer under `$CODEX_HOME/skills` (default `~/.codex/skills`). Neither skill enables reminders.
