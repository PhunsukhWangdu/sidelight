'use strict'
const fs = require('node:fs')
const path = require('node:path')

// Only distribute methods explicitly linked in Primer's entry point.
module.exports = function primerReferences(folder) {
  const entry = path.join(folder, 'SKILL.md')
  if (!fs.lstatSync(entry).isFile()) throw Error('Expected a regular file at ' + entry)
  const body = fs.readFileSync(entry, 'utf8')
  const links = body.matchAll(/\]\((references\/methods(?:-[a-z0-9]+)*\.md)\)/g)
  const methods = new Set(Array.from(links, match => match[1]))
  if (!methods.has('references/methods.md')) throw Error('Missing the common Primer method')
  return [...methods, 'references/reader-check.md']
}
