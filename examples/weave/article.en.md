# Does Codex read all 80+ skills?

You ask Codex to investigate a double charge. Skill Radar suggests a testing skill you forgot you had. How did it know? Did it read every instruction file first?

## A catalog can point to a book

A library catalog gives you a title and a shelf location. You still have to open the book to follow its instructions. In the Codex command-line session described here, the skill list showed names and file paths. Seeing that list alone tells you nothing about how many instruction files were opened.

In this setup, Codex loads a global reminder rule when a new chat starts. The model uses the task and the available skills to decide whether to suggest one. A suggestion doesn't run the skill. An early guess involved a background listener and a second model. The notes offer no evidence for that guess.

## Does the list disappear when reminders are off?

The list stayed put in this comparison. Two separate measurements help explain why that matters. Both used `o200k_base` to estimate length in tokens, the small units of text a model processes.

- **How long was the list?** In one new local chat, the names and paths of 120 skills took up about 2,734 tokens.
- **What changed with the switch?** A separate test kept the same 113 skills. The lists matched word for word. Turning reminders on added about 207 tokens to the new chat's input, including the markers around the rule.

**The 207 tokens measure only the difference in input length at the start of a chat.** The test didn't measure later turns or charges. Billing also depends on caching and the client.

## What if you only want help once?

Turn global reminders off and start a new chat. You can still ask, “$skill-radar I can reproduce the double charge. Which skill would help next?” Asking once leaves reminders off for the rest of the chat.

To try the comparison yourself, start a fresh chat for each setting. Keep the skills and the question the same. Compare the lists first, then the input lengths. If you switch clients, measure again.
