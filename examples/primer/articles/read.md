# Could a second tap mark your email unread again?

You tap a button to mark an email as read, but your phone freezes before the blue dot disappears. You’re about to tap again when you hesitate. If the first tap worked, could the second one undo it?

That depends on the button. Imagine your inbox offers two choices, **Mark as read** and **Toggle read status**. Which would you feel comfortable tapping again?

## Rewind the same message

Start each trial with the same unread message. Assume both taps go through, each sends the same instruction, and nobody changes the message in between. For now, watch just the blue dot that means unread.

Tap **Mark as read**. The dot disappears. Tap again. The instruction is still “Leave this message read.” It already is. The dot stays gone.

Rewind to unread and tap **Toggle read status**. Again, the dot disappears. This button means “Flip whatever state you find.” The second tap finds a read message, so it flips back to unread. There’s your dot.

| Button | Start | After one tap | After two |
| --- | --- | --- | --- |
| Mark as read | Unread | Read | Read |
| Toggle read status | Unread | Read | Unread |

Cover the left half of the table. Compare the last two cells **within each row**. When repeating the same operation has the same effect you care about as doing it once, the operation is **idempotent**. That has to hold from every allowed starting point. Even if the message starts out read, marking it as read once, twice or a dozen times leaves it read.

## What the dot can’t tell you

Your phone might say “Marked as read” the first time and “Already read” the second. Both instructions ran. The replies differed. The flag stayed the same. And knowing the operation is idempotent can’t tell you whether that first tap ever got through.

Now imagine a shared inbox where each tap also sends a colleague a notification. You see one dot disappear. Your colleague hears two pings. Once you count notifications, the second tap makes a difference.

## Your turn

The volume starts at 20 and tops out at 100. Tap **Set to 30** twice. Reset to 20 and tap **Add 5** twice. If you care only about the volume, which operation is idempotent?

What if you start at 100 and **Add 5** can’t push it any higher? Is that enough to decide?

Write down two numbers for each button before you read on.

---

### Did both routes end at 30?

**Set to 30** gives you **30, 30**. It always lands on 30, wherever you start. It’s idempotent.

**Add 5** gives you **25, 30**. Both routes finish at 30, but the comparison that matters is between taps one and two on the same button. Just one pair like 25 and 30 rules out idempotence. Getting 100 twice only tells you that you hit the ceiling.

Back at the frozen screen, ask what that button actually does. If the first tap worked and you do it again, who else might notice?
