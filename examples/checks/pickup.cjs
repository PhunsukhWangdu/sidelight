#!/usr/bin/env node
'use strict'

// A fictional lunch desk. Both decisions use the same clock and one reservation.
function compare(time) {
  if (typeof time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error('Use a desk-local time from 00:00 to 23:59, such as 12:00.')
  }
  const [hour, minute] = time.split(':').map(Number)
  const minutes = 60 * hour + minute
  const slot = sameDay => sameDay ? 'today' : 'tomorrow'
  return { rule: slot(minutes <= 720), shortcut: slot(minutes < 720) }
}

module.exports = compare
if (require.main === module) {
  try {
    const { rule, shortcut } = compare(process.argv[2])
    console.log(process.argv[2], '· rule', rule, '· shortcut', shortcut)
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
