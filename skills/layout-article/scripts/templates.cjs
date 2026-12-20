'use strict'

// Each theme has a light surface for article-specific ink and a contrasting page.
const themes = {
  press: {
    page: '#faf4e5', ink: '#14213b', panel: '#fffefb', accent: '#234bc1', tint: '#dce7ff',
    highlight: '#ffc442', rule: '#14213b', stroke: 1.7, radius: 2,
    font: 'Avenir Next, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif'
  },
  blueprint: {
    page: '#102c43', ink: '#f3fbff', panel: '#eefaff', accent: '#085674', tint: '#cae7fa',
    highlight: '#68edcf', rule: '#78bdd9', stroke: 1, radius: 0,
    font: 'Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif'
  },
  journal: {
    page: '#fcf7f0', ink: '#382b31', panel: '#fffefd', accent: '#7a3242', tint: '#f2ded6',
    highlight: '#dbebdc', rule: '#ad9186', stroke: 0.9, radius: 9,
    font: 'Georgia, Songti SC, Noto Serif CJK SC, Microsoft YaHei, serif'
  }
}
const defaults = { essay: 'journal', tutorial: 'blueprint', story: 'press' }
const types = ['dialogue', 'routes', 'slices', 'replay', 'handoff', 'pyramid']

function options(plan, style) {
  if (typeof style !== 'string' || !Object.hasOwn(defaults, style)) throw Error('Unknown article style')
  const theme = plan.theme ?? defaults[style]
  if (typeof theme !== 'string' || !Object.hasOwn(themes, theme)) throw Error('Unknown figure theme')
  return { theme, accent: plan.accent ?? themes[theme].accent }
}

function render(spec, opts, { check, list, label, wrap, width, escape, dark }) {
  const { theme, accent } = options(opts, opts.style || 'essay')
  const { page, ink, panel, tint, highlight, rule, stroke, radius, font } = themes[theme]
  const brand = dark(accent)
  const press = theme === 'press'
  const grid = theme === 'blueprint'
  const zh = opts.lang === 'zh-CN'
  const black = '#142034'
  const parts = []
  const transcript = []
  const add = s => parts.push(s)
  const rows = (s, width, size = 16) => wrap(s, width, size)
  const depth = (lines, size = 16) => lines.length * (size + 5)
  const pair = (values, name) => {
    const [a, b] = list(values, name, 2).map(v => label(v, name))
    check(a !== b, 'Use distinct ' + name)
    return [a, b]
  }
  function box(x, y, w, h, fill, border = 'none', r = radius) {
    add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${border}" stroke-width="${stroke}"/>`)
  }
  function path(d, color = ink, fill = 'none', weight = stroke) {
    add(`<path d="${d}" stroke="${color}" fill="${fill}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/>`)
  }
  function text(lines, x, cy, size = 16, color = ink, align = 'middle', weight = 600) {
    transcript.push(lines.join(zh ? '' : ' '))
    const top = cy - depth(lines, size) / 2 + size + 1
    lines.forEach((line, i) => add(`<text x="${x}" y="${top + i * (size + 5)}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(line)}</text>`))
  }
  function card(x, y, w, h, fill = panel) {
    if (press) box(x + 3, y + 3, w, h, ink)
    box(x, y, w, h, fill, rule)
  }
  function arrow(x, top, bottom, color = ink) {
    path(`M${x} ${top}V${bottom}m-4 -5 4 5 4 -5`, color, 'none', 1.7)
  }
  function symbol(name, x, y, lit) {
    const shapes = {
      star: 'M0 -10 3 -3 10 -3 5 2 6 10 0 6 -6 10 -5 2 -10 -3 -3 -3Z',
      bookmark: 'M-7 -10H7V10L0 5 -7 10Z',
      heart: 'M0 9C-20 -5 -6 -14 0 -6C6 -14 20 -5 0 9Z',
      dot: 'M0 -9A9 9 0 1 0 0 9A9 9 0 1 0 0 -9Z'
    }
    check(typeof name === 'string' && Object.hasOwn(shapes, name), 'Unknown symbol')
    add(`<g transform="translate(${x} ${y})">`)
    path(shapes[name], black, lit ? (press ? highlight : brand) : panel, 1.5)
    add('</g>')
  }
  function band(i) {
    return i ? [brand, '#ffffff'] : [highlight, black]
  }

  const heading = rows(spec.title, 328, 20)
  let y = 16 + depth(heading, 20)
  if (press) {
    box(0, 0, 360, 5, ink)
    box(0, 0, 108, 5, brand)
    box(108, 0, 42, 5, highlight)
  } else if (grid) {
    for (let i = 12; i < 360; i += 16) path(`M${i} 0v${y + 5}`, '#244860', 'none', 0.6)
    for (let i = 10; i < y; i += 16) path(`M0 ${i}h360`, '#244860', 'none', 0.6)
  }
  text(heading, theme === 'journal' ? 180 : 16, 13 + depth(heading, 20) / 2, 20, ink,
    theme === 'journal' ? 'middle' : 'start', 700)
  path(`M14 ${y + 6}H346`, grid ? highlight : rule)
  y += 20

  function dialogue() {
    const speakers = pair(spec.speakers, 'speakers').map(s => rows(s, 73, 14))
    for (const turn of list(spec.turns, 'turns', 1, 4)) {
      const [tag, a, b] = list(turn, 'turn', 3)
      const title = rows(tag, 300)
      const th = depth(title) + 14
      if (theme === 'journal') {
        text(title, 180, y + th / 2, 16, brand)
        y += th
        for (const [i, line] of [a, b].entries()) {
          const copy = rows(line, 218, 15)
          const height = Math.max(depth(copy, 15), depth(speakers[i], 14)) + 16
          box(i ? 14 : 106, y, 240, height, i ? tint : highlight)
          text(speakers[i], i ? 302 : 58, y + height / 2, 14, brand)
          text(copy, i ? 25 : 117, y + height / 2, 15, black, 'start', 400)
          y += height + 7
        }
        continue
      }
      const lines = [a, b].map(v => rows(v, 215, 15))
      const heights = lines.map((line, i) => Math.max(depth(line, 15), depth(speakers[i], 14)) + 13)
      const h = th + heights[0] + heights[1] + 6
      card(14, y, 329, h)
      box(14, y, 329, th, brand, press ? ink : 'none')
      text(title, 26, y + th / 2, 16, '#ffffff', 'start')
      y += th + 3
      lines.forEach((line, i) => {
        const mid = y + heights[i] / 2
        const [bg, fg] = band(i)
        box(22, y + 3, 85, heights[i] - 6, bg, 'none', 9)
        path(`M101 ${mid - 4}l11 4 -11 4Z`, bg, bg)
        text(speakers[i], 64, mid, 14, fg)
        text(line, 119, mid, 15, black, 'start', 500)
        y += heights[i]
      })
      y += 16
    }
    return y + 3
  }

  function routes() {
    const scene = spec.scene ?? (grid ? 'circuit' : press ? 'mountain' : 'trail')
    check(['mountain', 'circuit', 'trail'].includes(scene), 'Unknown route scene')
    const paths = list(spec.paths, 'paths', 2).map(v => list(v, 'path', 2))
    const titles = pair(paths.map(p => p[0]), 'paths').map(v => rows(v, 153))
    const th = Math.max(...titles.map(t => depth(t)))
    const details = paths.map(p => rows(p[1], 150, 15))
    const h = Math.max(...details.map(t => depth(t, 15)))
    path(`M180 ${y}v${th + 106 + h}`, rule, 'none', 1)
    paths.forEach((p, i) => {
      const cx = i ? 266 : 94
      text(titles[i], cx, y + th / 2)
      add(`<g transform="translate(${cx - 74} ${y + th + 6})">`)
      routeArt(scene, i === 1)
      add('</g>')
      text(details[i], cx, y + th + 103 + h / 2, 15)
    })
    return y + th + 117 + h
  }

  function routeArt(scene, direct) {
    if (scene === 'circuit') {
      for (let x = 10; x <= 138; x += 16) {
        for (let v = 12; v <= 76; v += 16) box(x - 1, v - 1, 2, 2, rule)
      }
      const wire = direct ? 'M10 44H138' : 'M10 44H42V12H74V76H106V44H138'
      path(wire, ink, 'none', 9)
      path(wire, grid ? brand : highlight, 'none', 5)
      for (const x of [10, 138]) box(x - 7, 37, 14, 14, panel, ink, 2)
    } else if (scene === 'trail') {
      for (const x of [43, 68, 93]) {
        path(`M${x} 50v-8`, ink, 'none', 2)
        path(`M${x - 9} 42l9 -23 9 23Z`, ink, tint)
      }
      const trail = direct ? 'M8 66L140 53' : 'M8 66C12 -14 119 -9 107 47S128 86 140 53'
      path(trail, ink, 'none', 7)
      path(trail, grid ? highlight : brand, 'none', 4)
      box(3, 61, 10, 10, panel, ink, 5)
      box(135, 48, 10, 10, panel, ink, 5)
    } else {
      path('M2 81L46 14 65 36 91 4 146 81Z', ink, tint)
      path('M46 14L37 48 65 36ZM91 4L86 35 109 29Z', brand, brand)
      if (direct) path('M45 82V71A29 29 0 0 1 103 71V82Z', black, black)
      const d = direct ? 'M6 76H141' : 'M6 76C94 66 11 56 48 43S119 39 103 53S117 72 141 76'
      path(d, black, 'none', 11)
      path(d, highlight, 'none', 7)
      for (const x of [6, 141]) box(x - 5, 71, 10, 10, panel, black, 5)
    }
  }

  function slices() {
    const data = list(spec.rows, 'rows', 2, 7).map(r => list(r, 'row', 3))
    // Move long stage labels above the pair, keeping the two paths aligned.
    const above = data.some(r => width(label(r[0]), 15) > 61)
    const heads = pair(spec.columns, 'columns').map(v => rows(v, above ? 142 : 112, 15))
    const th = Math.max(...heads.map(h => depth(h, 15))) + 16
    const body = data.map(r => {
      const cells = r.map((v, i) => rows(v, above ? (i ? 142 : 296) : (i ? 110 : 61), 15))
      const values = above ? cells.slice(1) : cells
      return { cells, h: Math.max(...values.map(c => depth(c, 15))) + 12 }
    })
    if (above) {
      const centers = [93, 267]
      heads.forEach((title, i) => {
        const [bg, fg] = band(i)
        box(centers[i] - 79, y, 158, th, bg)
        text(title, centers[i], y + th / 2, 15, fg)
      })
      y += th
      body.forEach(({ cells, h }, j) => {
        const tag = depth(cells[0], 15) + 14
        text(cells[0], 180, y + tag / 2, 15)
        y += tag
        centers.forEach((x, i) => {
          card(x - 79, y, 158, h, j === body.length - 1 ? tint : panel)
          text(cells[i + 1], x, y + h / 2, 15, black)
          if (j < body.length - 1) arrow(x, y + h + 6, y + h + 21)
        })
        y += h + (j === body.length - 1 ? 18 : 20)
      })
      return y
    }
    const height = th + body.reduce((n, r) => n + r.h, 0) + 21 * (body.length - 1) + 8
    const centers = [143, 282]
    heads.forEach((title, i) => {
      const x = centers[i], [bg, fg] = band(i)
      card(x - 63, y, 126, height)
      box(x - 63, y, 126, th, bg, press ? ink : 'none')
      text(title, x, y + th / 2, 15, fg)
    })
    y += th + 4
    body.forEach(({ cells, h }, j) => {
      text(cells[0], 42, y + h / 2, 15)
      centers.forEach((x, i) => {
        if (j) arrow(x, y - 19, y - 2, brand)
        if (j === body.length - 1) box(x - 58, y, 116, h, tint)
        text(cells[i + 1], x, y + h / 2, 15, black)
      })
      y += h + 21
    })
    return y
  }

  function replay() {
    const action = rows(spec.action, 72, 14)
    const expected = label(spec.expected, 'expected')
    const active = spec.symbol === undefined ? null : label(spec.active, 'active')
    const goal = rows((zh ? '预期结果 · ' : 'Expected · ') + expected, 310, 15)
    text(goal, 180, y + depth(goal, 15) / 2, 15)
    y += depth(goal, 15) + 12
    for (const row of list(spec.rows, 'rows', 2, 4)) {
      const [tag, before, after] = list(row, 'row', 3).map(v => label(v))
      const pass = after === expected
      const title = rows(tag, 227)
      const th = depth(title) + 10
      text(title, 14, y + th / 2, 16, ink, 'start')
      box(254, y, 91, th, pass ? '#006453' : '#a63421', grid ? rule : 'none')
      text([pass ? (zh ? '通过' : 'Pass') : (zh ? '失败' : 'Fail')], 299, y + th / 2, 15, '#ffffff')
      y += th + 9
      const states = [before, after].map(v => rows(v, 101, 15))
      const icon = spec.symbol === undefined ? 0 : 28
      const h = Math.max(depth(action, 14) + 24, ...states.map(t => depth(t, 15) + 25 + icon))
      states.forEach((lines, i) => {
        const cx = i ? 286 : 73
        card(cx - 58, y, 116, h)
        box(cx - 57, y + 1, 114, 13, tint)
        for (let k = 0; k < 3; k++) box(cx - 49 + k * 8, y + 5, 4, 4, brand, 'none', 2)
        if (icon) symbol(spec.symbol, cx, y + 31, [before, after][i] === active)
        text(lines, cx, y + (h + 14 + icon) / 2, 15, black)
      })
      text(action, 180, y + h / 2 - 7, 14)
      path(`M146 ${y + (h + depth(action, 14)) / 2 + 3}h67m-6 -5 6 5 -6 5`, ink, 'none', 2)
      y += h + 19
    }
    return y
  }

  function handoff() {
    const from = rows(spec.from, 292)
    const h = depth(from) + 17
    card(25, y, 310, h)
    text(from, 180, y + h / 2, 16, black)
    y += h
    const dest = list(spec.branches, 'branches', 2).map(b => list(b, 'branch', 2, 5))
    const heads = pair(dest.map(b => b[0]), 'audiences').map(v => rows(v, 138, 15))
    const th = Math.max(...heads.map(t => depth(t, 15))) + 16
    path(`M180 ${y + 4}v12M92 ${y + 16}h176`)
    return Math.max(...dest.map((b, i) => {
      const cx = i ? 268 : 92, [bg, fg] = band(i)
      arrow(cx, y + 16, y + 32)
      const items = b.slice(1).map(v => rows(v, 135, 15))
      const top = y + 38
      card(cx - 78, top, 156, th + items.reduce((n, r) => n + depth(r, 15) + 16, 0))
      box(cx - 78, top, 156, th, bg, press ? ink : 'none')
      text(heads[i], cx, top + th / 2, 15, fg)
      let line = top + th
      items.forEach((item, j) => {
        if (j) path(`M${cx - 66} ${line}h132`, rule, 'none', 0.8)
        text(item, cx, line + depth(item, 15) / 2 + 8, 15, black, 'middle', 500)
        line += depth(item, 15) + 16
      })
      return line + 18
    }))
  }

  function pyramid() {
    const levels = list(spec.levels, 'levels', 2, 6)
    const stacked = theme === 'journal' || levels.some(r => width(label(list(r, 'level', 2)[0]), 15) > 68)
    const step = 68 / levels.length
    const fills = [brand, tint, panel, highlight]
    levels.forEach((row, i) => {
      const [name, detail] = list(row, 'level', 2)
      const outer = Math.round(168 - step * i)
      const inner = Math.round(168 - step * (i + 1))
      const left = rows(name, stacked ? inner * 2 - 20 : 68, 15)
      const right = rows(detail, inner * 2 - (stacked ? 20 : 100), 15)
      const h = (stacked ? depth(left, 15) + depth(right, 15) + 3 : Math.max(depth(left, 15), depth(right, 15))) + 17
      const fill = i === 0 ? brand : fills[1 + (i - 1) % 3]
      const color = i ? black : '#ffffff'
      path(`M${180 - outer} ${y}H${180 + outer}L${180 + inner} ${y + h}H${180 - inner}Z`, rule, fill)
      if (stacked) {
        text(left, 180, y + 8 + depth(left, 15) / 2, 15, color, 'middle', 700)
        text(right, 180, y + h - 9 - depth(right, 15) / 2, 15, color, 'middle', 400)
      } else {
        const split = 180 - inner + 83
        text(left, split - 41, y + h / 2, 15, color)
        path(`M${split} ${y + 8}v${h - 16}`, color, 'none', 1)
        text(right, split + 9, y + h / 2, 15, color, 'start', 500)
      }
      y += h + 5
    })
    return y + 10
  }

  const end = { dialogue, routes, slices, replay, handoff, pyramid }[spec.type]()
  let height = end
  if (spec.note !== undefined) {
    const note = rows(spec.note, 303, 15)
    const h = depth(note, 15) + 16
    box(14, end, 332, h, ink)
    text(note, 180, end + h / 2, 15, page)
    height += h + 14
  }
  const alt = escape(label(spec.alt ?? spec.title, 'alt'))
  const desc = spec.caption === undefined
    ? escape(transcript.slice(1).join(' · '))
    : escape(label(spec.caption, 'caption'))
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${height * 2}" viewBox="0 0 360 ${height}" xml:lang="${zh ? 'zh-CN' : 'en'}" role="img" aria-label="${alt}">`,
    `<title>${alt}</title><desc>${desc}</desc>`,
    `<rect width="360" height="${height}" fill="${page}"/>`,
    `<g font-family="${font}">`, ...parts, '</g></svg>\n'
  ].join('\n')
}

module.exports = { types, options, render }
