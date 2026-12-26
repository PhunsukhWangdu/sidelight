'use strict'

// These patterns use the same measured text, palette and transcript as templates.cjs.
// Keep each pair together when a label wraps, including in the shortest branch.
function node(c, pair, name, w, inset = 0) {
  const [title, detail] = c.list(pair, name, 2)
  const head = c.rows(title, w - 18 - inset, 15)
  const body = c.rows(detail, w - 16, 14)
  const split = c.depth(head, 15)
  return { head, body, split, h: split + c.depth(body, 14) + 17 }
}

function trace(spec, c) {
  const { list, rows, depth, text, path, arrow, panel, ink, brand, rule, highlight, black } = c
  const branches = list(spec.branches, 'branches', 2, 3)
  const edges = spec.edges === undefined ? [] : list(spec.edges, 'edges', branches.length + 1)
  let y = c.y

  function file(x, top, w, n, fill) {
    const right = x + w, fold = right - 15
    path(`M${x} ${top}H${fold}l15 15V${top + n.h}H${x}Z`, rule, fill)
    path(`M${fold} ${top}v15h15Z`, rule, c.tint)
    text(n.head, x + 9, top + 6 + n.split / 2, 15, fill === highlight ? black : brand, 'start', 700)
    text(n.body, x + 9, top + 9 + n.split + depth(n.body, 14) / 2, 14, black, 'start', 500)
  }

  const root = node(c, spec.from, 'from', 206, 12)
  const via = node(c, spec.via, 'via', 206, 12)
  file(77, y, 206, root, panel)
  y += root.h
  const link = edges.length ? rows(edges[0], 145, 14) : []
  const gap = depth(link, 14) + 21
  arrow(180, y + 2, y + gap - 4)
  if (link.length) text(link, 191, y + gap / 2, 14, ink, 'start')
  y += gap
  file(77, y, 206, via, highlight)
  y += via.h

  // A third file is easier to read down a tree than in three narrow columns.
  if (branches.length === 3) {
    path(`M77 ${y - 18}H24V${y}`, ink, 'none', 1.7)
    for (const [i, entry] of branches.entries()) {
      const label = edges.length ? rows(edges[i + 1], 87, 14) : []
      const w = label.length ? 211 : 280
      const leaf = node(c, entry, 'branch', w, 12)
      const mid = y + Math.max(depth(label, 14) + 12, leaf.h / 2 + 13)
      const end = 340 - w
      path(`M24 ${y}V${mid}H${end - 4}m-5 -4 5 4 -5 4`, ink, 'none', 1.7)
      if (label.length) text(label, 74, mid - 5 - depth(label, 14) / 2, 14)
      file(end, mid - leaf.h / 2, w, leaf, panel)
      y = mid + leaf.h / 2
      if (i < 2) path(`M24 ${mid}V${y}`, ink, 'none', 1.7)
    }
    return y + 15
  }

  const labels = edges.slice(1).map(v => rows(v, 143, 14))
  const rail = y + 14 + Math.max(0, ...labels.map(lines => depth(lines, 14)))
  path(`M180 ${y + 1}V${rail}M92 ${rail}H268`, ink, 'none', 1.7)
  const leaves = branches.map(entry => node(c, entry, 'branch', 156, 12))
  leaves.forEach((leaf, i) => {
    const cx = i ? 268 : 92
    if (labels.length) text(labels[i], cx, (y + rail) / 2, 14)
    arrow(cx, rail, rail + 17)
    file(cx - 78, rail + 22, 156, leaf, panel)
  })
  return rail + 37 + Math.max(...leaves.map(n => n.h))
}

function prefix(spec, c) {
  const { list, pair, rows, depth, zh, text, box, path, arrow, brand, black, tint, ink, rule } = c
  const parts = list(spec.parts, 'parts', 2, 4)
  const step = 284 / parts.length
  const labels = parts.map(v => rows(v, step - 12, 14))
  const legend = pair(spec.legend === undefined
    ? (zh ? ['复用的前缀', '本轮新增'] : ['Reused prefix', 'New content'])
    : spec.legend, 'legend').map(v => rows(v, 133, 14))
  let y = c.y, h = 38
  for (const [i, label] of labels.entries()) {
    h = Math.max(h, depth(label, 14) + 14)
    text([zh ? `第${i + 1}轮` : `Run ${i + 1}`], 35, y + h / 2, 14)
    for (let j = 0; j <= i; j++) {
      const x = 64 + step * j
      const cx = x + (step - 5) / 2
      if (j < i) arrow(cx, y - 16, y - 4)
      box(x, y, step - 5, h, i === j ? brand : tint, rule)
      text(labels[j], cx, y + h / 2, 14, i === j ? '#ffffff' : black)
    }
    y += h + 20
  }
  path(`M14 ${y - 6}H346`, rule)
  const height = Math.max(...legend.map(lines => depth(lines, 14)))
  const cy = y + height / 2 + 6
  legend.forEach((lines, i) => {
    const x = i ? 190 : 16
    box(x, cy - 7, 14, 14, i ? brand : tint, rule, 2)
    text(lines, x + 21, cy, 14, ink, 'start')
  })
  return y + height + 22
}

function cycle(spec, c) {
  const { list, rows, depth, path, text, box, ink, panel, rule, tint, brand, black, highlight } = c
  const center = rows(spec.center, 86, 15)
  const steps = list(spec.steps, 'steps', 4).map((pair, i) => node(c, pair, 'step', i % 2 ? 116 : 148))
  const middle = Math.max(steps[1].h, steps[3].h, depth(center, 15) + 39)
  const top = c.y + steps[0].h / 2
  const cy = c.y + steps[0].h + 15 + middle / 2
  const bottom = cy + middle / 2 + 15 + steps[2].h / 2
  // Each corner ends on the incoming face of the next station, clockwise.
  const right = cy - steps[1].h / 2 - 4, left = cy + steps[3].h / 2 + 4
  path(`M257 ${top}Q288 ${top} 288 ${right}m-4 -5 4 5 4 -5`, ink, 'none', 2)
  path(`M288 ${cy + steps[1].h / 2 + 3}Q288 ${bottom} 258 ${bottom}m5 -4 -5 4 5 4`, ink, 'none', 2)
  path(`M103 ${bottom}Q72 ${bottom} 72 ${left}m-4 5 4 -5 4 5`, ink, 'none', 2)
  path(`M72 ${cy - steps[3].h / 2 - 3}Q72 ${top} 102 ${top}m-5 -4 5 4 -5 4`, ink, 'none', 2)
  const fills = [brand, panel, highlight, tint]
  steps.forEach((n, i) => {
    const x = [180, 288, 180, 72][i], y = [top, cy, bottom, cy][i]
    const w = i % 2 ? 116 : 148
    box(x - w / 2, y - n.h / 2, w, n.h, fills[i], rule)
    const start = y - n.h / 2 + 7
    text(n.head, x, start + n.split / 2, 15, i ? black : '#ffffff', 'middle', 700)
    text(n.body, x, start + n.split + 3 + depth(n.body, 14) / 2, 14, i ? black : '#ffffff', 'middle', 500)
  })
  const mark = cy - depth(center, 15) / 2 - 3
  path(`M170 ${mark}a10 10 0 0 1 19 -5m0 -5v6h-6`, ink, 'none', 2)
  path(`M190 ${mark}a10 10 0 0 1 -19 5m0 5v-6h6`, ink, 'none', 2)
  text(center, 180, cy + 15, 15, ink, 'middle', 700)
  return bottom + steps[2].h / 2 + 15
}

function gate(spec, c) {
  const { rows, text, box, path, arrow, depth, pair, brand, highlight, ink, rule, black, panel, tint } = c
  const start = rows(spec.start, 200)
  const test = rows(spec.check, 221)
  const exits = ['fail', 'pass'].map(k => node(c, spec[k], k, 147, 19))
  pair([spec.fail[0], spec.pass[0]], 'outcomes')
  const h = depth(start) + 16
  const mid = c.y + h / 2
  box(70, c.y, 220, h, brand)
  text(start, 180, mid, 16, '#ffffff')
  let y = c.y + h
  arrow(180, y + 3, y + 19)
  y += 23
  const half = (depth(test) + 16) / 2
  path(`M62 ${y}h236l18 ${half} -18 ${half}H62l-18 -${half}Z`, rule, tint)
  text(test, 180, y + half, 16, black)
  y += half * 2 + 13
  path(`M180 ${y - 13}V${y}M100 ${y}H272`, ink, 'none', 1.7)
  const header = Math.max(...exits.map(n => n.split)) + 12
  const body = Math.max(...exits.map(n => depth(n.body, 14))) + 17
  exits.forEach((n, i) => {
    const x = i ? 272 : 100
    arrow(x, y, y + 16)
    box(x - 74, y + 20, 148, header + body, panel, rule)
    box(x - 74, y + 20, 148, header, i ? brand : highlight)
    const line = y + 20 + header / 2, color = i ? '#ffffff' : black
    path(i ? `M${x - 64} ${line}l4 4 7 -9` : `M${x - 63} ${line - 4}l8 8m0 -8 -8 8`, color, 'none', 2)
    text(n.head, x + 10, line, 15, color)
    text(n.body, x, line + (header + body) / 2, 14, black, 'middle', 500)
  })
  y += 20 + header + body
  path(`M100 ${y + 2}v14H10V${mid}H65m-6 -4 6 4 -6 4`, ink, 'none', 1.8)
  return y + 30
}

const patterns = { trace, prefix, cycle, gate }
module.exports = { types: Object.keys(patterns), render: (spec, ctx) => patterns[spec.type](spec, ctx) }
