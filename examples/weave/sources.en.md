# Seven notes, in order

These are translations of the [original Chinese notes](sources.jsonl). The number after S is also the line number in that file. The two measurements in D were supplied with the example. They were not rerun for this article.

## A · S001 · Question

With over 80 skills installed, does Radar send all 80-plus instruction files to the AI?

## B · S002 · Early guess

Maybe a program listens in the background and calls another model to pick a skill.

## C · S003 · Mechanism in this Codex setup

Codex loads a global reminder rule in a new chat. The model considers the task and available skills before suggesting one. A suggestion alone does not run a skill.

## D · S004 · Two measurements

In one new local CLI chat, the names and paths of 120 skills took about 2,734 tokens. In a separate controlled test with the same 113 skills in both runs, the lists were identical. Enabling reminders added about 207 tokens, including the rule markers. Both estimates used o200k_base.

## E · S005 · Limits

Billing depends on caching and the client. You can still invoke the skill manually with global reminders off. The switch affects new chats. Asking once does not enable reminders for the whole chat.

## F · S006 · Follow-up

If reminders are off, does the list disappear too?

## G · S007 · Correction after the first draft

Please fix “charged an extra 207 tokens per turn.” This comparison only measured the input length of a new chat.
