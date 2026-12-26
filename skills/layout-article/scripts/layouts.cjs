'use strict'

// The same short facts can be read as fields, records, parallel tasks or a sequence.
const types = ['brief', 'matrix', 'lanes', 'timeline']
function render(spec, ctx) {
  let { y } = ctx
  const { list, check, label, rows, depth, text, box, path, card, ink, black, brand, panel,
    page, tint, highlight, rule, grid, theme } = ctx
  const line = grid ? highlight : brand
  const colors = [line, grid ? '#ffae83' : '#c54621', grid ? '#88e8d9' : '#00776c', grid ? tint : '#78459f']
  const entries = (key, n, max) => {
    const items = list(spec[key], key, 2, max).map(r => list(r, key + ' row', n).map(v => label(v)))
    check(new Set(items.map(r => r[0])).size === items.length, 'Use distinct ' + key + ' labels')
    return items
  }
  function station(x, mid, r, c) {
    box(x - r, mid - r, r * 2, r * 2, c, 'none', r)
    box(x - r + 3, mid - r + 3, r * 2 - 6, r * 2 - 6, page, 'none', r - 3)
  }
  if (spec.type === 'brief') {
    const fields = entries('fields', 2, 6).map(([name, value]) => {
      const tag = rows(name, 86, 14), detail = rows(value, 197, 15)
      return { tag, detail, h: Math.max(depth(tag, 14), depth(detail, 15)) + 19 }
    })
    const h = fields.reduce((sum, row) => sum + row.h, 0)
    const subject = rows(spec.subject, 260)
    const th = depth(subject) + 23
    if (theme === 'field' || theme === 'terminal') {
      const log = theme === 'terminal'
      if (log) box(14, y, 332, th, '#333646')
      else path(`M110 ${y + th - 3}v${h + 5}m4 0v-${h + 5}`, brand, 'none', 0.8)
      text(subject, log ? 26 : 180, y + th / 2, 16, line, log ? 'start' : 'middle', 700)
      y += th
      for (const [i, row] of fields.entries()) {
        const mid = y + row.h / 2
        if (log) {
          path(`M114 ${mid - 3}h9m-9 6h9`, rule, 'none', 1.5)
        } else {
          if (i === fields.length - 1) box(119, y + 4, 227, row.h - 8, highlight)
          path(`M14 ${y}H346`, rule, 'none', 0.7)
        }
        text(row.tag, 100, mid, 14, log ? tint : brand, 'end', 700)
        text(row.detail, 134, mid, 15, ink, 'start', 500)
        y += row.h
      }
      path(`M14 ${y}H346`, rule, 'none', 0.7)
      return y + 18
    }
    card(15, y, 329, h + th + 8)
    box(15, y, 329, th, brand)
    box(30, y + th / 2 - 10, 16, 20, panel, 'none', 2)
    path(`M34 ${y + th / 2 - 4}h8m-8 4h8m-8 4h5`, brand, 'none', 1.5)
    text(subject, 58, y + th / 2, 16, '#ffffff', 'start', 700)
    y += th + 4
    for (const [i, { tag, detail, h }] of fields.entries()) {
      if (i) path(`M27 ${y}H332`, rule, 'none', 0.8)
      const mid = y + h / 2
      box(25, y + 5, 98, h - 10, i === fields.length - 1 ? highlight : tint)
      text(tag, 74, mid, 14, black)
      text(detail, 134, mid, 15, black, 'start', 500)
      y += h
    }
    return y + 22
  }

  if (spec.type === 'matrix') {
    for (const [i, [name, method, result]] of entries('rows', 3, 5).entries()) {
      const tag = rows(name, 298, 15)
      const a = rows(method, 123, 15), b = rows(result, 133, 15)
      const h = Math.max(depth(a, 15), depth(b, 15)) + 20
      const th = depth(tag, 15) + 12
      if (theme === 'field' || theme === 'journal') {
        text(tag, 180, y + th / 2, 15, ink)
        path(`M15 ${y + th}H345`, line)
      } else {
        box(15, y, 5, th - 4, colors[i % 4])
        text(tag, 29, y + th / 2 - 2, 15, ink, 'start', 700)
      }
      y += th
      box(15, y, 142, h, i % 2 ? highlight : tint)
      text(a, 86, y + h / 2, 15, black)
      path(`M164 ${y + h / 2}h24m-6 -5 6 5 -6 5`, line, 'none', 2)
      text(b, 201, y + h / 2, 15, ink, 'start', 500)
      y += h + 11
    }
    return y + 5
  }

  if (spec.type === 'lanes') {
    const tracks = entries('lanes', 2, 4)
    const endpoint = (value, fill) => {
      const words = rows(value, 274)
      const h = depth(words) + 16
      box(14, y, 332, h, fill, 'none', theme === 'metro' ? h / 2 : ctx.radius)
      text(words, 180, y + h / 2, 16, fill === brand ? '#ffffff' : black)
      y += h
    }
    endpoint(spec.from, brand)
    // Compact parallel columns for a studio spread. Long words or four lanes
    // use the full-width track layout below so no labels need truncating.
    if (theme === 'studio' && tracks.length <= 3) {
      const w = (342 / tracks.length) - 10
      let columns
      try {
        columns = tracks.map(([a, b]) => ({ title: rows(a, w - 14, 15), detail: rows(b, w - 14, 14) }))
      } catch (error) {
        if (!/^(Shorten|Too many lines)/.test(error.message)) throw error
      }
      if (columns) {
        const th = Math.max(...columns.map(c => depth(c.title, 15))) + 20
        const h = th + Math.max(...columns.map(c => depth(c.detail, 14))) + 22
        for (const [i, col] of columns.entries()) {
          const x = 14 + i * (w + 10), mid = x + w / 2
          path(`M${mid} ${y}v${h + 44}`, brand, 'none', 1.8)
          card(x, y + 22, w, h, i % 2 ? highlight : tint)
          text(col.title, mid, y + 22 + th / 2, 15, black, 'middle', 700)
          path(`M${x + 10} ${y + 22 + th}h${w - 20}`, brand)
          text(col.detail, mid, y + 22 + (th + h) / 2, 14, black, 'middle', 400)
        }
        y += h + 44
        endpoint(spec.to, tint)
        return y + 16
      }
    }
    if (theme === 'field' || theme === 'terminal') {
      const log = theme === 'terminal'
      const tasks = tracks.map(([name, detail]) => {
        const a = rows(name, 89, 15), b = rows(detail, 176, 14)
        return { a, b, h: Math.max(depth(a, 15), depth(b, 14)) + 30 }
      })
      const total = tasks.reduce((sum, task) => sum + task.h, 0)
      path(`M26 ${y}v${total}M334 ${y}v${total}`, line, 'none', 1.6)
      for (const [i, { a, b, h }] of tasks.entries()) {
        const mid = y + h / 2
        path(`M26 ${mid}h14m280 0h14`, line, 'none', 1.6)
        if (log) box(40, y + 4, 280, h - 8, '#2c3041')
        else {
          box(40, y + 4, 96, h - 8, i % 2 ? panel : tint)
          path(`M140 ${y + h - 4}h180`, rule, 'none', 0.7)
        }
        text(a, 88, mid, 15, line, 'middle', 700)
        text(b, 140, mid, 14, ink, 'start', 400)
        y += h
      }
      endpoint(spec.to, tint)
      return y + 16
    }
    const top = y
    const nodes = tracks.map(([name, detail]) => {
      const a = rows(name, 230, 16), b = rows(detail, 230, 14)
      const h = depth(a) + depth(b, 14) + 24
      const node = { a, b, h, mid: y + h / 2 }
      y += h
      return node
    })
    // Shared terminals, separate colored paths. No implied order between lanes.
    for (const [i, node] of nodes.entries()) {
      const { a, b, h, mid } = node
      const left = 18 + (nodes.length - 1 - i) * 7, right = 360 - (18 + i * 7)
      const color = colors[i]
      path(`M${left} ${top}V${mid - 10}l10 10H47M313 ${mid}H${right - 10}l10 10V${y}`, color, 'none', 3.6)
      station(48, mid, 6, color)
      station(312, mid, 6, color)
      if (i) path(`M64 ${mid - h / 2}H296`, rule, 'none', 0.7)
      text(a, 180, mid - depth(b, 14) / 2 - 2, 16, ink, 'middle', 700)
      text(b, 180, mid + depth(a) / 2 + 2, 14, ink, 'middle', 400)
    }
    endpoint(spec.to, tint)
    return y + 16
  }

  const stages = entries('steps', 2, 6)
  const focus = spec.focus
  check(focus === undefined || Number.isInteger(focus) && focus >= 1 && focus <= stages.length,
    'focus must be a one-based step number')
  const centers = []
  for (const [i, [name, value]] of stages.entries()) {
    const active = i + 1 === focus
    const title = rows(name, 244), detail = rows(value, 244, 15)
    const h = depth(title) + depth(detail, 15) + 22
    centers.push(y + 10 + depth(title) / 2)
    if (active) box(57, y, 288, h, highlight)
    else if (i && i !== focus) path(`M72 ${y - 3}H332`, rule, 'none', 0.7)
    text(title, 73, centers[i], 16, active ? black : line, 'start', 700)
    text(detail, 73, y + h - 9 - depth(detail, 15) / 2, 15, active ? black : ink, 'start', 400)
    y += h + 6
  }
  path(`M32 ${centers[0]}V${centers.at(-1)}`, line, 'none', theme === 'metro' ? 6 : 2)
  centers.forEach((cy, i) => {
    if (theme === 'terminal') {
      box(19, cy - 13, 26, 26, i + 1 === focus ? highlight : tint)
      text([String(i + 1).padStart(2, '0')], 32, cy, 14, black)
    } else {
      station(32, cy, i + 1 === focus ? 13 : 8, i + 1 === focus ? colors[1] : line)
      if (i + 1 === focus) box(27, cy - 5, 10, 10, colors[1], 'none', 5)
    }
  })
  return y + 7
}

module.exports = { types, render }
