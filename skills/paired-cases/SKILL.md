---
name: paired-cases
description: Test a disputed requirement or regression by constructing two inputs that differ in exactly one meaningful fact. Use for counterexamples, boundary cases, 正反例 or a rule that looks right but changes behavior.
---

# Paired Cases

Find the smallest difference that separates two plausible readings of a rule. Answer in the user's language.

1. State the observable decision, its source, and the tempting shortcut. Use the user's rule, an agreed example, or an existing contract for the expected outcome. If sources disagree, say which decision needs resolving. Do not use the implementation under test as the source of truth.
2. Freeze every other input. Choose a single fact that should change the outcome under the intended rule but leaves the shortcut unchanged. If testing an invariant instead, flip a fact the correct rule should ignore and the shortcut incorrectly uses. At a boundary, include equality and its nearest useful neighbor in the stated units. If both rules change on every possible pair, use a pair where they predict different results and explain that both change.
3. Show exactly two rows. Name the changed fact, expected outcome and shortcut's prediction for each. At least one row must distinguish the rules. If neither does, change the pair or explain why the rules cannot be distinguished over the stated inputs. Never infer equivalence from two matching observations alone.
4. If the user wants a check and an authorized local test path is available, exercise both rows through the same public entry point. Keep actual results separate from predictions. For a failing case, report the smallest reproducible input. When only designing examples, label them as predictions and stop before editing code.

## Example

A queued job is ready when every prerequisite has finished. A shortcut treats only jobs with an empty prerequisite list as ready. Fix the job in the queue with exactly one prerequisite A.

| A finished? | Expected readiness | Shortcut predicts |
| --- | --- | --- |
| No | Waiting | Waiting |
| Yes | Ready | Waiting |

The second row distinguishes “nothing left to do” from “nothing was required”. Taking away the worker slot would test dispatch, a separate decision.
