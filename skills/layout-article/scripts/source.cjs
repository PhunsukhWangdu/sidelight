'use strict'
const path = require('node:path')
const { readFileSync } = require('node:fs')
const { createHash } = require('node:crypto')
const md = require('markdown-it')({ html: false }).use(require('markdown-it-footnote'))
const esc = md.utils.escapeHtml
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const literal = s => s.replace(/[!-/:-@[-`{-~]/g, '\\$&')
const clean = s => s.trim().replace(/\s+/g, ' ')

// The original stays intact in source.*. Links in reading copies retain their
// labels. An explicit URL alone would turn back into a link in many editors.
const address = /(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"'*\[\]{}|，。！？；：、（）【】《》“”]+/gi
function prose(text) {
  // A NUL marker is safe here because draft input cannot contain NULs.
  return text.replace(/<\/?a(?:\s[^>]*)?>/gi, '').replace(address, url => {
    // A Chinese sentence may resume immediately after an ASCII address.
    // Do not mistake a Chinese hostname or a path starting in Han for prose.
    const han = url.search(/\p{Script=Han}/u)
    if (han > 0 && /\.[a-z]{2,}\b/i.test(url.slice(0, han)) && /[\w-]/.test(url[han - 1])) {
      return '\0' + url.slice(han)
    }
    let suffix = url.match(/[.,;:!?)]+$/)?.[0] || ''
    if (suffix.includes(')') && url.includes('(')) suffix = suffix.replace(')', '')
    return '\0' + suffix
  }).replace(/(\*{1,3})\0\1/g, '\0').replace(/[ \t]*[（(][ \t]*\0[ \t]*[）)]/g, '').replaceAll('\0', '')
}

md.renderer.rules.link_open = md.renderer.rules.link_close = md.renderer.rules.footnote_anchor = () => ''
md.renderer.rules.footnote_ref = (tokens, i) => `<sup class="footnote-ref">[${tokens[i].meta.id + 1}]</sup>`

// Reuse markdown-it's token boundaries so nested parentheses, titles,
// references and code examples do not have to be parsed by URL regexes.
function unlinked(src, env, omitted) {
  const state = new md.inline.State(src, md, env, [])
  let copy = '', last = 0
  while (state.pos < src.length) {
    const start = state.pos
    md.inline.skipToken(state)
    const raw = src.slice(start, state.pos)
    if (raw.length < 2) continue
    let replacement
    if (raw.startsWith('[') && !raw.startsWith('[^')) {
      const labelEnd = md.helpers.parseLinkLabel(state, start, true)
      replacement = unlinked(src.slice(start + 1, labelEnd), env, omitted)
    } else if (raw.startsWith('^[')) {
      replacement = '^[' + (unlinked(raw.slice(2, -1), env, omitted) || omitted) + ']'
    } else if (raw.startsWith('![')) {
      const image = md.parseInline(raw, { references: env.references })[0].children[0]
      const file = image.attrGet('src')
      const alt = prose(image.content)
      if (file && !/^(?:[a-z][a-z+\d.-]*:|\/)/i.test(file)) {
        replacement = raw.includes('](') && prose(raw) === raw ? raw : `![${alt}](${file})`
      } else replacement = alt
    } else if (raw.startsWith('<')) {
      replacement = prose(raw.slice(1, -1).replace(/^mailto:/i, ''))
    } else if (raw.startsWith('`')) replacement = raw
    else continue
    copy += prose(src.slice(last, start)) + replacement
    last = state.pos
  }
  return copy + prose(src.slice(last))
}

function readingCopy(lines, tokens, env, lang) {
  const result = lines.slice()
  const omitted = lang === 'zh-CN' ? '〔网址见原稿〕' : '[URL in source]'
  const covered = new Set()
  for (const t of tokens) {
    if (t.type === 'inline') {
      const labels = t.children.filter(c => c.type === 'text')
      for (const label of labels) label.content = prose(label.content)
      for (const image of t.children.filter(c => c.type === 'image')) {
        image.content = prose(image.content)
        for (const part of image.children) if (part.type === 'text') part.content = prose(part.content)
        if (image.attrGet('title')) image.attrSet('title', prose(image.attrGet('title')))
      }
      if (labels.length && !t.children.some(c => c.content.trim() || c.type === 'image')) labels[0].content = omitted
    }
    if (!t.map || !['inline','tr_open','fence','code_block','hr'].includes(t.type)) continue
    const [from, to] = t.map
    for (let i = from; i < to; i++) covered.add(i)
    if (t.type !== 'inline' && t.type !== 'tr_open') continue
    const src = lines.slice(from, to).join('\n')
    if (!/\[|<|https?:|ftp:|www\./i.test(src)) continue
    const clean = unlinked(src, env, omitted)
    const empty = /^\s*(?:>\s*)*(?:#{1,6}|[-*+]|\d+[.)]|\[\^[^\]]+\]:)?\s*$/.test(clean)
    const copy = (clean !== src && empty ? clean + omitted : clean).split('\n')
    for (let i = from; i < to; i++) result[i] = copy[i - from] ?? ''
  }
  // Reference definitions are absent from the rendered token stream. Local
  // image references have already been converted to inline images above.
  if (env.references) for (let i = 0; i < lines.length; i++) {
    if (covered.has(i) || !/^\s*(?:>\s*)*\[[^\]^]+\]:/.test(lines[i])) continue
    result[i] = ''
    while (lines[i + 1]?.trim() && !covered.has(i + 1)) result[++i] = ''
  }
  return result
}

function plain(original, plan, lang) {
  const format = text => literal(prose(text) || (lang === 'zh-CN' ? '〔网址见原稿〕' : '[URL in source]'))
  const start = original.findIndex(s => s.trim())
  const boundaries = original.map((line, i) => {
    const text = line.trim()
    if (!text) return ''
    const title = plan.title != null ? plan.title === text :
      i === start && !original[i + 1]?.trim() && text.length < 85 && !/[。.!！]$/.test(text)
    const prefix = title ? '# ' : plan.headings?.includes(text) ? '## ' : ''
    return prefix ? prefix + format(text) : null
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
        emit(format(text) + (i + 1 < end ? '  ' : ''), i + 1)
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
  const lang = plan.lang || (/[\u3400-\u9fff]/.test(raw) ? 'zh-CN' : 'en')
  const { lines, offsets } = txt ? plain(original, plan, lang) : { lines: original }
  const env = {}
  const tokens = md.parse(lines.join('\n'), env)
  const copy = readingCopy(lines, tokens, env, lang)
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
  const title = headings.find(h => h.tag === 'h1')?.text || clean(blocks[0].group.flatMap(t => t.children || [t]).map(t => t.content).join('')).slice(0, 72)
  const render = group => md.renderer.render(group, md.options, env)
  return { blocks, bytes, lang, style, title, headings, tables, warnings, render, lines: copy, tail,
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

module.exports = { parse, esc, hash, clean, literal, prose, locate, verifyBars }
