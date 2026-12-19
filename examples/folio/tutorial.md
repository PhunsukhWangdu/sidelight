# A borrowing limit in two checks

A library lends up to three books per card. A suspended card cannot borrow, even when its count is zero. Which check wins?

## Test the card first

If the card is suspended, stop and return `hold`. Otherwise, check the number of books already out.

```js
function borrow(suspended, count) {
  if (suspended) return 'hold'
  return count < 3 ? 'lend' : 'limit'
}
```

## Check the boundary

Run the count check only for active cards. Two books leave one slot. At three books the next loan is blocked.

| Card | Books out | Expected return value | Reason |
| --- | ---: | --- | --- |
| Suspended | 0 | `hold` | The first check stops the request |
| Active | 2 | `lend` | One slot remains |
| Active | 3 | `limit` | No slots remain |

## Verify the result

1. Save the function and the following checks in the same JavaScript file.
2. Run the file with Node. All three checks should pass without output.

```js
const assert = require('node:assert/strict')
assert.equal(borrow(true, 0), 'hold')
assert.equal(borrow(false, 2), 'lend')
assert.equal(borrow(false, 3), 'limit')
```
