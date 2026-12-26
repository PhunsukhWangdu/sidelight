'use strict'
const templates = require('./templates.cjs')

const paper = '#fffdf7'
const ink = '#172e2c'
const muted = '#4f625e'
const line = '#cad4cc'
const orange = '#a3411e'

function check(ok, message) {
  if (!ok) throw new Error(message)
}

function list(items, name, min, max = min) {
  check(Array.isArray(items) && items.length >= min && items.length <= max, name + ' needs ' +
    (min === max ? min : min + '–' + max) + ' entries')
  return items
}

function label(value, name = 'label') {
  check(typeof value === 'string' && value.trim() && value.length <= 512 &&
    !/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069\ufffe\uffff]/u.test(value), 'Invalid ' + name)
  return value.trim()
}

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

// Use a dark variant for white-on-color labels and thin arrows, even with a pale brand color.
function dark(hex) {
  check(/^#[\da-f]{6}$/i.test(hex), 'Expected a six-digit hex accent')
  const rgb = hex.slice(1).match(/../g).map(c => parseInt(c, 16))
  const linear = v => v <= 10 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4
  const luminance = () => rgb.map(linear).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
  while (luminance() > 0.14) rgb.forEach((v, i) => { rgb[i] = Math.floor(v * 0.93) })
  return '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('')
}

// Reserve space for fallback fonts. Keep words, numbers and punctuation together.
function width(text, size) {
  let em = 0
  for (const c of text) {
    if (c === ' ') em += 0.30
    else if (/[ilI.,':!|]/.test(c)) em += 0.35
    else if (/[frt()\[\]-]/.test(c)) em += 0.45
    else if (/[a-z0-9]/.test(c) && !/[mw]/.test(c)) em += 0.64
    else if (/[A-Z]/.test(c) && !/[MW]/.test(c)) em += 0.8
    else if (/[Mmw]/.test(c)) em += 0.94
    else em += 1.05
  }
  return em * size
}

function wrap(value, limit, size) {
  const rows = []
  let row = ''
  const words = label(value).match(/\s+|[“‘（《「]*(?:[\w'’.%+-]+|.)[?!,;:，。？！：、；”’）》」]*/gu)
  for (const word of words) {
    if (width(row + word, size) > limit && row.trim()) {
      rows.push(row.trim())
      row = ''
    }
    row += word.trim() || (row ? ' ' : '')
    check(width(row, size) <= limit, 'Shorten the figure label “' + value + '”')
  }
  if (row.trim()) rows.push(row.trim())
  check(rows.length <= 4, 'Too many lines in “' + value + '”')
  return rows
}

function render(spec, opts = {}) {
  if (templates.types.includes(spec.type)) {
    return templates.render(spec, opts, { check, list, label, wrap, width, escape, dark })
  }
  const { lang = 'en', accent = '#08675d' } = opts
  const zh = /^zh\b/i.test(lang)
  const teal = dark(accent)
  const colors = [teal, orange]
  const alt = escape(label(spec.alt, 'alt'))
  const caption = escape(label(spec.caption, 'caption'))
  const parts = []

  function box(x, y, w, h, fill, border = 'none', radius = 6) {
    parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${border}"/>`)
  }

  function text(rows, x, center, size = 17, color = ink, weight = 700, align = 'middle') {
    const top = center - (rows.length - 1) * (size + 6) / 2
    rows.forEach((s, i) => {
      const y = Math.round(top + size * 0.33 + i * (size + 6))
      parts.push(`<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(s)}</text>`)
    })
  }

  function path(d, color, fill = 'none') {
    parts.push(`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`)
  }

  function arrow(x, top, bottom, color) {
    path(`M${x} ${top}V${bottom}m-5 -5 5 5 5 -5`, color)
  }

  function envelope(x, y, state) {
    check(/^(已读|未读|read|unread)$/i.test(state), 'Unknown mail state')
    if (/^(未读|unread)$/i.test(state)) {
      box(x, y - 7, 18, 14, ink, 'none', 2)
      path(`M${x + 2} ${y - 4}l7 5 7 -5`, paper)
    } else {
      path(`M${x} ${y - 2}l9 -6 9 6v10h-18zM${x} ${y - 2}l9 5 9 -5`, ink)
    }
  }

  function compare() {
    check(spec.arrows === undefined || typeof spec.arrows === 'boolean', 'arrows must be a boolean')
    check(spec.symbol === undefined || spec.symbol === 'mail', 'Unknown symbol')
    const centers = [73, 263]
    const headings = list(spec.columns, 'columns', 2).map(s => wrap(s, 120, 17))
    const h = Math.max(...headings.map(a => a.length)) * 23 + 16
    headings.forEach((heading, i) => {
      box(centers[i] - 65, 12, 130, h, colors[i])
      text(heading, centers[i], 12 + h / 2, 17, paper)
    })
    let y = 12 + h + 15
    const rows = list(spec.rows, 'rows', 1, 8)
    // Reserve the same font size across both columns. An unbroken word
    // such as “Tomorrow” can fit at 16px without splitting or clipping.
    let stateSize = 17
    if (!spec.symbol) {
      for (const row of rows) {
        for (const cell of list(row, 'row', 3).slice(1)) {
          for (const word of label(cell).match(/[\w'’.%+-]+/g) || []) {
            while (stateSize > 15 && width(word, stateSize) > 92) stateSize--
          }
        }
      }
    }
    rows.forEach((row, index) => {
      const [step, ...cells] = list(row, 'row', 3)
      const tag = wrap(step, 78, 15)
      const states = cells.map(cell => wrap(cell, spec.symbol ? 68 : 92, stateSize))
      const height = Math.max(tag.length * 21, ...states.map(a => a.length * 23)) + 16
      const cy = y + height / 2
      text(tag, 168, cy, 15, muted, 400)
      states.forEach((state, i) => {
        const x = centers[i]
        if (index && spec.arrows) arrow(x, y - 24, y - 6, colors[i])
        box(x - 52, y, 104, height, '#ffffff', line)
        if (spec.symbol) envelope(x - (/^[已未]读$/.test(cells[i]) ? 31 : 42), cy, cells[i])
        text(state, x + (spec.symbol ? 13 : 0), cy, stateSize)
      })
      y += height + 28
    })
    return y - 28 + 12
  }

  function flow() {
    const sequence = list(spec.steps, 'steps', spec.branches ? 1 : 2, 8)
    function track(items, x, y, w, color) {
      items.forEach((item, i) => {
        const rows = wrap(item, w - 22, 17)
        const h = rows.length * 23 + 16
        if (i) arrow(x, y - 23, y - 6, color)
        box(x - w / 2, y, w, h, '#ffffff', line)
        text(rows, x, y + h / 2)
        y += h + 28
      })
      return y - 28
    }
    const end = track(sequence, 168, 12, 302, teal)
    if (spec.branches === undefined) return end + 12
    const branches = list(spec.branches, 'branches', 2)
    const tags = branches.map(b => wrap(b.when, 128, 16))
    check(branches[0].when.trim() !== branches[1].when.trim(), 'Use distinct conditions')
    const h = Math.max(...tags.map(a => a.length)) * 22 + 12
    path(`M168 ${end + 4}v12M86 ${end + 16}h164`, ink)
    const ends = branches.map((branch, i) => {
      const x = i ? 250 : 86
      arrow(x, end + 16, end + 34, colors[i])
      box(x - 75, end + 40, 150, h, colors[i])
      text(tags[i], x, end + 40 + h / 2, 16, paper)
      arrow(x, end + 44 + h, end + 62 + h, colors[i])
      return track(list(branch.steps, 'branch steps', 1, 6), x, end + 68 + h, 150, colors[i])
    })
    return Math.max(...ends) + 12
  }

  function layers() {
    let y = 12
    for (const group of list(spec.layers, 'layers', 1, 6)) {
      const title = wrap(group.label, 278, 17)
      const items = list(group.items, 'items', 1, 6).map(s => wrap(s, 265, 16))
      const h = title.length * 23 + 18
      box(12, y, 312, h + items.reduce((n, rows) => n + rows.length * 22 + 20, 0) + 4, '#edf2ed')
      text(title, 26, y + h / 2, 17, teal, 700, 'start')
      y += h
      for (const rows of items) {
        const height = rows.length * 22 + 12
        box(24, y, 288, height, '#ffffff', line)
        text(rows, 168, y + height / 2, 16, ink, 400)
        y += height + 8
      }
      y += 16
    }
    return y
  }

  function bars() {
    const [source, period, unit, base] = ['source', 'period', 'unit', 'denominator'].map(key => {
      const value = label(spec[key], key)
      const missing = /^(?:[-–—?？.]+|unknown|missing|none|n\/?a|tbd|not (?:provided|specified|available))$/i
      const absent = /^(?:来源|数据)?(?:未知|不详|无|待补|未提供|未注明|缺失|暂无)(?:数据)?(?:来源)?$/
      const noSource = /^(?:no|missing|unknown) (?:data|source)$/i
      check(![missing, absent, noSource].some(re => re.test(value)), 'Missing ' + key)
      return value
    })
    const percent = /^(?:%|％|percent|percentage|百分比)$/i.test(unit)
    if (percent) check(!/^0(?:\.0+)?(?:$|\s|[\u3400-\u9fff])/.test(base), 'Zero denominator')
    const names = new Set()
    const data = list(spec.values, 'values', 1, 10).map(row => {
      const [name, n] = list(row, 'bar', 2)
      check(Number.isFinite(n) && n >= 0 && n <= (percent ? 100 : Number.MAX_SAFE_INTEGER), 'Invalid bar value')
      check(!names.has(label(name)), 'Duplicate bar label')
      names.add(name.trim())
      return { name, n }
    })
    const max = percent ? 100 : Math.max(...data.map(r => r.n))
    const numberWidth = Math.max(...data.map(r => width(String(r.n), 17)))
    check(numberWidth <= 156, 'Choose a more readable unit for these values')
    let y = 14

    function note(value, size = 15, color = muted, weight = 400) {
      const rows = wrap(value, 302, size)
      const h = rows.length * (size + 6)
      text(rows, 17, y + h / 2, size, color, weight, 'start')
      y += h + 4
    }
    note(period + ' · ' + unit, 17, ink, 700)
    y += 8
    for (const { name, n } of data) {
      const rows = wrap(name, 288 - numberWidth, 17)
      text(rows, 17, y + rows.length * 23 / 2, 17, ink, 400, 'start')
      text([String(n)], 319, y + rows.length * 23 / 2, 17, teal, 700, 'end')
      y += rows.length * 23 + 6
      box(17, y, 302, 12, '#e4eae5', 'none', 0)
      if (n) box(17, y, n / max * 302, 12, teal, 'none', 0)
      y += 28
    }
    text(['0'], 17, y, 15, muted, 400, 'start')
    if (max) text([String(max)], 319, y, 15, muted, 400, 'end')
    y += 19
    box(17, y, 302, 1, line, 'none', 0)
    y += 12
    note((zh ? '口径 · ' : 'Base · ') + base)
    note((zh ? '来源 · ' : 'Source · ') + source)
    return y + 8
  }

  const types = { compare, flow, layers, bars }
  check(typeof spec.type === 'string' && Object.hasOwn(types, spec.type), 'Unknown diagram type')
  const height = types[spec.type]()
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="672" height="${height * 2}" viewBox="0 0 336 ${height}" xml:lang="${zh ? 'zh-CN' : 'en'}" role="img" aria-label="${alt}">`,
    `<title>${alt}</title><desc>${caption}</desc>`,
    `<rect width="336" height="${height}" rx="10" fill="${paper}"/>`,
    '<g font-family="Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif">',
    ...parts,
    '</g></svg>\n'
  ].join('\n')
}

module.exports = { render }
