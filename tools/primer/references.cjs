'use strict'
const fs = require('node:fs')
const path = require('node:path')

// Only distribute reference files explicitly linked in Primer's entry point.
// Private local files like author.local.md are never packaged.
module.exports = function primerReferences(folder) {
  const entry = path.join(folder, 'SKILL.md')
  if (!fs.lstatSync(entry).isFile()) throw Error('Expected a regular file at ' + entry)
  const body = fs.readFileSync(entry, 'utf8')
  // Match both markdown link format [](references/xxx.md) and backtick format `references/xxx.md`
  const linkPattern = /\]\((references\/[a-z0-9-]+\.md)\)/g
  const backtickPattern = /`(references\/[a-z0-9-]+\.md)`/g
  const refs = new Set([
    ...Array.from(body.matchAll(linkPattern), m => m[1]),
    ...Array.from(body.matchAll(backtickPattern), m => m[1])
  ])
  // Require the common methodology as the mandatory baseline
  if (!refs.has('references/common.md')) throw Error('Missing the common Primer methodology (references/common.md)')
  // Filter out any local-only files that should never be distributed
  const localOnly = ['references/style.md', 'author.local.md']
  for (const local of localOnly) refs.delete(local)
  refs.delete('references/author.local.md')
  return [...refs]
}
