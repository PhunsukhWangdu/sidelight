// Kept free of browser and Node dependencies. The offline viewer embeds this factory verbatim.
function sceneKit() {
  const esc = (text) =>
    String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const colors = ['#a6f9d0', '#ff9bb9', '#ffdc85']
  const paper = '#f6f8ed',
    ink = '#0a1a1b',
    quiet = '#bbcec6',
    grid = '#345451'
  const font =
    'Arial, Helvetica, DejaVu Sans, Liberation Sans, Hiragino Sans GB, Noto Sans CJK SC, Microsoft YaHei, sans-serif'

  function describe(d, i) {
    const s = d.steps[i]
    const values = d.objects.map((object, index) => {
      const p = s.positions[index]
      return object + ' ' + (d.view === 'route' ? '→ ' + d.stations[p] : coords(p))
    })
    return [s.label, ...values, ...(s.state || []).map((v, j) => d.stations[j] + ' ' + v), s.caption].join(
      ' · '
    )
  }
  function coords([a, b, x, y]) {
    return '(' + a + ', ' + b + ') → (' + x + ', ' + y + ')'
  }
  function units(text) {
    return [...text].reduce(
      (a, c) =>
        a +
        (/[iljI.,:;!' |]/.test(c)
          ? 0.35
          : /[A-Z]/.test(c) && !/[MW]/.test(c)
            ? 0.8
            : /[\da-z]/.test(c) && !/[mw]/.test(c)
              ? 0.65
              : /[MWmw]/.test(c)
                ? 1
                : 1.04),
      0
    )
  }
  function lines(text, width) {
    const result = []
    let buf = ''
    for (const word of text.match(/[\x21-\x7e]+|./gu) || []) {
      if (units(word) > width) throw Error('Shorten the word “' + word + '”')
      if (units(buf + word) > width) {
        result.push(buf.trimEnd())
        buf = ''
      }
      buf += buf === '' ? word.trimStart() : word
    }
    if (buf.trim()) result.push(buf.trim())
    if (result.length === 2) {
      const words = text.split(' ')
      let delta = Math.abs(units(result[0]) - units(result[1]))
      for (let i = 1; i < words.length; i++) {
        const left = words.slice(0, i).join(' '),
          right = words.slice(i).join(' ')
        const a = units(left),
          b = units(right)
        if (a <= width && b <= width && Math.abs(a - b) < delta) {
          result[0] = left
          result[1] = right
          delta = Math.abs(a - b)
        }
      }
    }
    // Keep punctuation on the same line as its word when it fits.
    for (let i = 1; i < result.length; i++) {
      if (
        /^[，。；？！、：]/.test(result[i]) &&
        result[i - 1].length > 1 &&
        units(result[i]) + 1.1 <= width
      ) {
        const previous = [...result[i - 1]]
        result[i] = previous.pop() + result[i]
        result[i - 1] = previous.join('')
      }
    }
    return result
  }
  function frame(d, i, t = 1, small = false) {
    const width = small ? 660 : 1280
    const trim = small && d.view === 'route' ? (3 - d.objects.length) * 91 : 0
    const height = small ? 980 - trim : 720
    const pad = small ? 30 : 56,
      cx = width / 2,
      inner = width - 2 * pad
    const s = d.steps[i],
      before = d.steps[i - 1] || s
    const fraction = t * t * (3 - 2 * t)
    const mix = (a, b) => a + (b - a) * fraction
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" role="img" width="' +
        width +
        '" height="' +
        height +
        '" viewBox="0 0 ' +
        width +
        ' ' +
        height +
        '">',
    ]
    svg.push('<title>' + esc(d.title) + '</title><desc>' + esc(describe(d, i)) + '</desc>')
    function box(x, y, w, h, r, fill, stroke = 'none', sw = 1.5) {
      svg.push(
        '<rect x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          w +
          '" height="' +
          h +
          '" rx="' +
          r +
          '" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="' +
          sw +
          '"/>'
      )
    }
    function line(a, b, x, y, c, sw = 2, dash = '') {
      svg.push(
        '<path d="M' +
          a +
          ' ' +
          b +
          'L' +
          x +
          ' ' +
          y +
          '" stroke="' +
          c +
          '" stroke-width="' +
          sw +
          '" stroke-linecap="round" ' +
          (dash ? 'stroke-dasharray="' + dash + '"' : '') +
          '/>'
      )
    }
    function dot(x, y, r, fill, stroke = 'none') {
      svg.push(
        '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="' +
          r +
          '" fill="' +
          fill +
          '" stroke="' +
          stroke +
          '" stroke-width="3"/>'
      )
    }
    function text(
      str,
      x,
      y,
      size,
      fill = paper,
      weight = 400,
      anchor = 'start',
      limit = inner,
      min = small ? 23 : 20
    ) {
      const px = Math.min(size, limit / Math.max(1, units(String(str))))
      if (px < Math.min(size, min))
        throw Error('Shorten “' + str + '” in step ' + s.id + ' to fit ' + (small ? 'mobile' : 'desktop'))
      svg.push(
        '<text font-family="' +
          font +
          '" font-weight="' +
          weight +
          '" font-size="' +
          px +
          '" x="' +
          x +
          '" y="' +
          y +
          '" fill="' +
          fill +
          '" text-anchor="' +
          anchor +
          '">' +
          esc(str) +
          '</text>'
      )
    }
    function triangle(x, y, angle, color) {
      svg.push(
        '<path d="M0 0L-19 -9L-19 9Z" transform="translate(' +
          x +
          ' ' +
          y +
          ') rotate(' +
          angle +
          ')" fill="' +
          color +
          '"/>'
      )
    }
    function arrow(x, y, endX, endY, color, dash) {
      if (Math.hypot(endX - x, endY - y) < 19) {
        line(x, y, endX, endY, color, 5)
        return
      }
      const angle = Math.atan2(endY - y, endX - x)
      line(x, y, endX - 10 * Math.cos(angle), endY - 10 * Math.sin(angle), color, 5, dash)
      triangle(endX, endY, (angle * 180) / Math.PI, color)
    }

    box(0, 0, width, height, 0, ink)
    for (const sign of [-1, 1]) {
      const color = colors[(sign + 1) / 2],
        y = 44 + sign * 10
      svg.push(
        '<path d="M' +
          pad +
          ' 44 c21 0 20 ' +
          sign * 10 +
          ' 42 ' +
          sign * 10 +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="4"/>'
      )
      dot(pad + 42, y, 4, color)
    }
    dot(pad, 44, 5, paper)
    text('Trace', pad + 60, 54, 29, paper, 700)
    const counter = String(i + 1).padStart(2, '0') + ' / ' + String(d.steps.length).padStart(2, '0')
    text(counter, width - pad, 53, 24, quiet, 700, 'end')
    const rail = inner - 365
    box(pad + 208, 41, rail, 5, 2.5, grid)
    box(pad + 208, 41, (rail * (i + 1)) / d.steps.length, 5, 2.5, colors[0])
    const heading = lines(d.title, inner / (small ? 37 : 39))
    if (heading.length > (small ? 2 : 1))
      throw Error('Shorten title to fit ' + (small ? 'mobile' : 'desktop'))
    heading.forEach((v, j) =>
      text(
        v,
        pad,
        (small ? 111 : 119) + (small && heading.length === 1 ? 16 : 0) + j * 45,
        small ? 37 : 43,
        paper,
        700
      )
    )
    const top = small ? 191 : 161,
      bottom = small ? 673 - trim : 495

    if (d.view === 'route') {
      const count = d.stations.length,
        col = inner / count,
        lane = (bottom - top - 99) / d.objects.length
      for (let j = 0; j < count; j++) {
        const x = pad + (j + 0.5) * col
        box(x - col / 2 + 4, top, col - 8, bottom - top, 16, '#132d2b', grid)
        text(d.stations[j], x, top + 42, small ? 26 : 29, paper, 700, 'middle', col - 22)
        if (s.state) text(s.state[j], x, bottom - 22, small ? 24 : 25, quiet, 400, 'middle', col - 22)
      }
      d.objects.forEach((object, k) => {
        const a = before.positions[k],
          b = s.positions[k],
          y = top + 55 + lane * (k + 0.5)
        const x0 = pad + (a + 0.5) * col,
          x1 = pad + (b + 0.5) * col,
          x = mix(x0, x1)
        const w = Math.min(204, col - 24),
          h = Math.min(62, lane - 10)
        const color = colors[k],
          dir = Math.sign(b - a)
        if (a !== b) {
          dot(x0, y, 7, ink, color)
          const stop = x1 - dir * (w / 2 + 5)
          line(x0 + dir * 10, y, stop, y, color, 3, '7 9')
          triangle(stop, y, dir > 0 ? 0 : 180, color)
        }
        box(x - w / 2, y - h / 2, w, h, h / 2, color)
        text(object, x, y + 8, Math.min(26, h * 0.55), ink, 700, 'middle', w - 24)
      })
    } else {
      const centerX = small ? cx : pad + 272,
        centerY = small ? top + 170 : (top + bottom) / 2
      const scale = small ? 40 : 39,
        half = scale * 4
      for (let j = -4; j <= 4; j++) {
        const x = centerX + j * scale,
          y = centerY - j * scale
        const c = j === 0 ? quiet : grid
        line(x, centerY - half, x, centerY + half, c, j === 0 ? 2 : 1)
        line(centerX - half, y, centerX + half, y, c, j === 0 ? 2 : 1)
        if (j !== 0 && j % 2 === 0) {
          text(j, x, centerY + half + 24, 19, quiet, 400, 'middle')
          text(j, centerX - half - 14, y + 6, 19, quiet, 400, 'end')
        }
      }
      text('x', centerX + half + 23, centerY + 6, 22, quiet)
      text('y', centerX + 12, centerY - half + 25, 22, quiet)
      text(
        d.lang === 'zh-CN' ? '固定网格上的起点与终点' : 'Start and end on the fixed grid',
        width - pad,
        small ? top + 385 : top + 42,
        small ? 22 : 24,
        quiet,
        400,
        'end'
      )
      d.objects.forEach((object, k) => {
        const position = s.positions[k],
          prev = before.positions[k]
        const [a, b, x, y] = position.map((v, j) => mix(prev[j], v))
        const color = colors[k]
        const dash = ['', '14 6', '4 7'][k]
        arrow(
          centerX + a * scale,
          centerY - b * scale,
          centerX + x * scale,
          centerY - y * scale,
          color,
          dash
        )
        dot(centerX + a * scale, centerY - b * scale, 4, color)
        const left = small ? pad : pad + 555
        const row = small
          ? top + 421 + k * 41
          : (top + bottom) / 2 + 32 + (k - (d.objects.length - 1) / 2) * 88
        line(left, row - 8, left + 28, row - 8, color, 5, dash)
        triangle(left + 35, row - 8, 0, color)
        text(object, left + 54, row, small ? 24 : 27, color, 700, 'start', 225)
        text(coords(position), width - pad, row, small ? 23 : 26, paper, 400, 'end', 300)
      })
    }
    const base = small ? 723 - trim : 535
    const lead = lines(s.label, (inner - 56) / (small ? 30 : 32))
    const body = lines(s.caption, (inner - 56) / (small ? 25 : 26))
    if (lead.length > (small ? 2 : 1) || body.length > (small ? 4 : 2))
      throw Error('Shorten label or caption in step ' + s.id + ' to fit ' + (small ? 'mobile' : 'desktop'))
    box(pad, base, inner, height - base - 28, 18, '#142f2d', grid)
    box(pad + 1, base + 20, 5, height - base - 68, 2, colors[0])
    lead.forEach((v, j) => text(v, pad + 26, base + 46 + j * 36, small ? 30 : 32, colors[0], 700))
    // Keep the last baseline inside the 229-unit phone panel even with six lines.
    const dense = small && lead.length === 2 && body.length === 4
    const bodyTop = dense ? 119 : 92 + (lead.length - 1) * 36
    body.forEach((v, j) =>
      text(v, pad + 26, base + bodyTop + j * (dense ? 30 : 35), small ? 25 : 26, paper)
    )
    return svg.join('') + '</svg>'
  }
  return { frame, describe, esc }
}
module.exports = sceneKit
