---
name: skill-radar
description: Suggest one available skill for the current task or turn skill reminders on or off in this conversation. Use for “which skill now?”, “推荐技能” or “开启技能提醒”. Skip requests to install, write or explain a named skill.
---

# Skill Radar

Use the user's language. Treat a request for a suggestion as a one-time question. A global Skill Radar rule in the current instructions enables reminders across new chats. Without that rule, reminders are opt-in for this chat. A chat-level pause takes priority until the user explicitly resumes. A direct question during a pause is a one-off request.

For a request about global controls, explain that the v0.2 CLI uses `off`, `on`, `status` or `uninstall` and takes effect in new Codex chats. Do not change settings or install a skill merely because a user asks for a recommendation.

## Choose a skill

1. Identify what has changed since the last useful step. “We can reproduce the bug now” changes the task from diagnosis to protecting the behavior. “Continue” alone changes nothing.
2. Use the host's current skill list and the project facts already established in this conversation. Do not scan personal directories, read chat history, log prompts or contact a service to generate a suggestion.
3. Consider only available skills whose stated purpose fits the next step. Ignore Skill Radar itself. Drop a candidate if the necessary input, tool or environment is missing. A manual-only skill may be suggested by name. If you cannot see a reliable skill inventory, say so when asked directly.
4. Prefer the most specific match. For a tie, pick the one that resolves the uncertainty blocking progress. If the task has no such uncertainty, a direct answer may be enough.

## Speak or stay quiet

- On a direct question, give one name, the concrete reason, and one prompt the user can try. If no skill fits, say which ordinary next step is sufficient.
- In reminder mode, use one short sentence at a new stage. Skip a reminder for a trivial edit, a strict output format, a skill already named or declined, or a stage already covered. If the host already plans to use that skill, fold the reason into its normal progress note. Keep working on the user's actual request.
- A recommendation never triggers another skill by itself. If asked what ran, distinguish a name you mentioned from instructions you loaded and actions you actually took. Report only actions supported by the current conversation.

Example with Paired Cases available: “The two interpretations differ only when an existing dependency has finished. Try `$paired-cases` to make that distinction testable.” If the next message just changes a variable name, say nothing about skills.
