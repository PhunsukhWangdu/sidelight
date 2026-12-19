'use strict'
const path = require('node:path')
const { readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const md = require('markdown-it')({ html: false }).use(require('markdown-it-footnote'))
const esc = md.utils.escapeHtml
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const literal = s => s.replace(/[!-/:-@[-`{-~]/g, '\\$&')
const clean = s => s.trim().replace(/\s+/g, ' ')

function plain(original, plan) {
  const start = original.findIndex(s => s.trim())
  const boundaries = original.map((line, i) => {
    const text = line.trim()
    if (!text) return ''
    const title = plan.title != null ? plan.title === text :
      i === start && !original[i + 1]?.trim() && text.length < 85 && !/[。.!！]$/.test(text)
    const prefix = title ? '# ' : plan.headings?.includes(text) ? '## ' : ''
    return prefix ? prefix + literal(text) : null
  })
  // A fence adds Markdown lines without advancing the source line number.
  const lines = [], offsets = [0]
  function emit(line, end) {
    lines.push(line)
    offsets.push(end)
  }
  for (let i = 0; i < original.length;) {
    if (boundaries[i] !== null) {
      emit(boundaries[i], i + 1)
      i++
      continue
    }
    // Preserve ASCII indentation verbatim. Ideographic spaces belong to prose.
    let end = i, indented = false
    while (boundaries[end] === null) {
      if (/^[ \t]/.test(original[end])) indented = true
      end++
      if (indented && boundaries[end] === '') {
        // A still-indented continuation can follow blank lines within a function.
        let next = end
        while (boundaries[next] === '') next++
        if (boundaries[next] === null && /^[ \t]/.test(original[next])) end = next
      }
    }
    if (indented && end > i + 1) {
      const runs = original.slice(i, end).join('\n').match(/`{3,}/g) || []
      const fence = runs.reduce((f, s) => s.length >= f.length ? s + '`' : f, '```')
      emit(fence, i)
      for (; i < end; i++) emit(original[i], i + 1)
      emit(fence, end)
    } else {
      for (; i < end; i++) {
        const text = original[i].replace(/^[ \t]+|[ \t]+$/g, '')
        emit(literal(text) + (i + 1 < end ? '  ' : ''), i + 1)
      }
    }
  }
  return { lines, offsets }
}

function parse(file, plan = {}) {
  const bytes = readFileSync(file)
  const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  if (!raw.trim() || raw.includes('\0')) throw Error('Expected a nonempty UTF-8 draft')
  const txt = /\.txt$/i.test(file)
  const original = raw.split(/\r\n?|\n/)
  const { lines, offsets } = txt ? plain(original, plan) : { lines: original }
  const env = {}
  const tokens = md.parse(lines.join('\n'), env)
  const lang = plan.lang || (/[\u3400-\u9fff]/.test(raw) ? 'zh-CN' : 'en')
  const warnings = []
  const blocks = []
  const seen = new Map()
  const headings = []
  const tables = []
  const used = new Set()
  const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replace(/ /g, '-')
  let tail = []
  for (let i = 0; i < tokens.length;) {
    const t = tokens[i]
    if (t.type === 'footnote_block_open') { tail = tokens.slice(i); break }
    if (!t.map || t.level !== 0) throw Error('Unmapped Markdown block: ' + t.type)
    const [first, insertAt] = t.map
    const from = offsets?.[first] ?? first
    const to = offsets?.[insertAt] ?? insertAt
    let end = i + 1
    if (t.nesting) {
      while (end < tokens.length && tokens[end].level !== 0) end++
      end++
    }
    const group = tokens.slice(i, end)
    const source = original.slice(from, to).join('\n').replace(/\n+$/, '')
    const key = hash(source).slice(0, 12)
    const n = (seen.get(key) || 0) + 1
    seen.set(key, n)
    const id = 'p-' + key + (n > 1 ? '-' + n : '')
    const kind = t.type.replace(/_open$/, '')
    const block = { id, from, to, kind, source, group }
    if (insertAt !== to) block.insertAt = insertAt
    blocks.push(block)
    if (kind === 'heading') {
      const text = group[1].children.filter(c => !c.nesting).map(c => c.content).join('')
      const base = slug(text) || id
      let anchor = base
      for (let k = 1; used.has(anchor); k++) anchor = base + '-' + k
      used.add(anchor)
      t.attrSet('id', anchor)
      headings.push({ id, tag: t.tag, text, anchor })
    }
    if (kind === 'table') {
      const rows = []
      for (const cell of group) {
        if (cell.type === 'tr_open') rows.push([])
        if (cell.type === 'inline') rows.at(-1).push(clean(cell.content))
      }
      tables.push(rows.slice(1))
    }
    i = end
  }
  if (!blocks.length) throw Error('No visible article blocks')
  for (const [label, pos] of Object.entries(env.footnotes?.refs || {})) {
    if (pos < 0) throw Error('Unreferenced footnote ' + label.slice(1) + ' would be hidden. Resolve before layout.')
  }
  const style = plan.style || (blocks.some(b => ['fence','code_block','ordered_list'].includes(b.kind)) ? 'tutorial'
    : /(?:短篇|故事|随笔|short story|fiction)/i.test(raw.slice(0, 160)) ? 'story' : 'essay')
  if (!['essay', 'story', 'tutorial'].includes(style) || !['zh-CN', 'en'].includes(lang)) throw Error('Unknown style or language')
  const title = headings.find(h => h.tag === 'h1')?.text || clean(blocks[0].source).slice(0, 72)
  const render = group => md.renderer.render(group, md.options, env)
  return { blocks, bytes, lang, style, title, headings, tables, warnings, render, lines, tail,
    dir: path.dirname(path.resolve(file)), sourceFile: txt ? 'source.txt' : 'source.md' }
}

function locate(blocks, after) {
  const found = blocks.filter(b => b.id === after || (typeof after === 'string' && after.trim() && b.source.includes(after)))
  if (found.length !== 1) throw Error('Missing or ambiguous figure anchor: ' + after)
  return found[0]
}

// Only plot rows the reader can actually recompute in the manuscript.
function verifyBars(doc, spec) {
  const body = doc.blocks.filter(b => b.kind === 'paragraph').map(b => b.source).join('\n')
  for (const name of ['source', 'period', 'unit', 'denominator']) {
    if (!spec[name]?.trim() || !body.includes(spec[name])) throw Error('Missing chart evidence: ' + name)
  }
  const match = doc.tables.some(table => table.length === spec.values?.length &&
    table.every(([label, amount, ...extra], i) => !extra.length && label === spec.values[i][0] &&
      /^\d+(?:\.\d+)?%?$/.test(amount) && Number(amount.replace(/%$/, '')) === spec.values[i][1] &&
      (!amount.endsWith('%') || spec.unit === '%')))
  if (!match) throw Error('Chart values do not match a complete Markdown table')
}

module.exports = { parse, esc, hash, clean, literal, locate, verifyBars }
