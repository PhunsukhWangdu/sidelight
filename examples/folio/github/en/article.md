# Why can two clicks on the same button give different results?

There’s one unread email in your inbox. You click once. Nothing seems to happen, so you click again.

## What changes on the second click?

With “Mark as read”, the first click marks the email as read. The second leaves it read. With “Toggle read”, the first click marks it as read, but the second makes it unread again.

<!-- folio:mail -->
![Both start unread\. Both are read after one tap\. On the second\, Mark as read leaves the message read while Toggle read makes it unread\.](figures/mail.png)

*Fig. 1 · Read down each column\. The paths diverge on the second tap\.*
<!-- /folio:mail -->


The difference shows up on the second click. One button always sets the state to “read”. The other flips the current state every time.

## Now check the notifications

Suppose each click also sends a notification. Click “Mark as read” twice and the email still shows as read, but the recipient gets two notifications.

To tell whether an extra click matters, check the email’s state and what else the click did along the way.
