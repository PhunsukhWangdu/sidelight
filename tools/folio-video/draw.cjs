'use strict'

const { createCanvas, Path2D } = require('@napi-rs/canvas')
const fs = require('node:fs')
const path = require('node:path')
const paper = '#fffef9', cream = '#f7f4eb', ink = '#192b2a', teal = '#006e63', red = '#c84a1b'
const faint = '#aac1b8', mint = '#d4ede4', peach = '#ffe2ce'
const roman = '"Georgia", "Songti SC"', sans = '"Avenir Next", "Hiragino Sans GB"'
const ease = p => p * p * (3 - 2 * p)
const clamp = p => Math.min(1, Math.max(0, p))
const between = (a, b, p) => a + (b - a) * p
const at = (time, start, duration) => ease(clamp((time - start) / duration))

// Reflow the same word runs from the source block into the article. The second
// heading stays on screen as the two paths unfold underneath it.
function storyboard(zh, phone) {
  const local = (en, cn) => zh ? cn : en
  const source = path.join(__dirname, '../../examples/folio', local('mail.en.md', 'mail.md'))
  const blocks = fs.readFileSync(source, 'utf8').trim().replace(/^#+ /gm, '').split(/\r?\n\r?\n/)
  if (blocks.length !== 8 || !blocks[3].includes(local('Toggle read', '切换已读')) ||
      !blocks[6].includes(local('two notifications', '两条通知'))) throw Error('Check the edit against the storyboard')
  const canvas = createCanvas(1920, 1080), ctx = canvas.getContext('2d')
  function layer(paint) {
    ctx.save()
    paint()
    ctx.restore()
  }
  function fade(opacity, paint) {
    if (opacity > 0) layer(() => {
      ctx.globalAlpha *= opacity
      paint()
    })
  }
  function box(x, y, w, h, color, r = 0) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }
  function circle(x, y, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  function stroke(color, width, draw) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.beginPath()
    draw()
    ctx.stroke()
  }
  const line = (x, y, a, b, color, w) => stroke(color, w, () => {
    ctx.moveTo(x, y)
    ctx.lineTo(a, b)
  })
  const font = (size, family, weight) => { ctx.font = weight + ' ' + size + 'px ' + family }
  function label(text, x, y, size, color = ink, family = sans, weight = 'normal', align = 'left', fit = 1900) {
    font(size, family, weight)
    const w = ctx.measureText(text).width
    if (w > fit) font(size * fit / w, family, weight)
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(text, x, y)
    return Math.min(w, fit)
  }
  function underline(x, y, length, amount) {
    if (amount <= 0) return
    layer(() => {
      ctx.beginPath()
      ctx.rect(x - 10, y - 18, (length + 22) * amount, 52)
      ctx.clip()
      stroke(red, 8, () => {
        ctx.moveTo(x, y + 8)
        ctx.bezierCurveTo(x + 0.3 * length, y + 1, x + 0.7 * length, y - 7, x + length, y + 1)
      })
      stroke(red, 3, () => {
        ctx.moveTo(x + length * 0.59, y + 9)
        ctx.quadraticCurveTo(x + length * 0.9, y + 1, x + length + 8, y + 6)
      })
    })
  }
  const left = 108, pageX = 768, pageY = 186, pageWidth = 1044, pageHeight = 814
  const textLeft = pageX + 63, maxWidth = pageWidth - 126
  const runs = blocks.map(text => zh ? text.match(/.[，。？、”]*/gu) : text.match(/\S+\s*/g))
  function layout(raw) {
    let x = textLeft, y = pageY + (raw ? local(78, 94) : 110)
    return runs.map((group, i) => {
      const h1 = !raw && i === 0, h2 = !raw && i === 2
      const size = raw ? local(36, 44) : h1 ? local(61, 64) : h2 ? local(48, 60) : local(39, 46)
      const weight = h1 || h2 ? '700' : 'normal'
      font(size, roman, weight)
      const leading = raw ? local(46, 55) : h1 ? 78 : local(56, 72)
      if (!raw && i > 0) {
        y += i === 1 ? 88 : i === 2 ? 114 : 84
        x = textLeft
      }
      return group.map((text, j) => {
        if (raw && j === 0 && i) x += ctx.measureText('  ').width
        const width = ctx.measureText(text).width
        if ((h1 && (zh ? j === 8 : j === 4 || j === 8)) || x + ctx.measureText(text.trimEnd()).width > textLeft + maxWidth) {
          x = textLeft
          y += leading
        }
        const mark = { text, x, y, size, weight, width }
        x += width
        return mark
      })
    })
  }
  const raw = layout(true), typeset = layout(false)
  for (const marks of [raw.flat(), typeset.slice(0, 4).flat()]) {
    const end = marks.at(-1).y
    if (end > pageY + pageHeight - 22) throw Error('Article exceeds the page at ' + end)
    const shift = ((pageY + pageHeight - end) - (marks[0].y - pageY - marks[0].size * 0.78)) / 2
    marks.forEach(m => { m.y += shift })
  }
  const heading = typeset[2]
  const headWidth = heading.at(-1).x + heading.at(-1).width - textLeft
  const accent = local('second click?', '改变了什么？')
  const start = heading.findIndex((m, i) => heading.slice(i).map(s => s.text).join('') === accent)
  if (start < 0 || heading[0].y !== heading.at(-1).y) throw Error('Review the question heading')
  const offset = heading[start].x - textLeft
  function article(t) {
    const lift = at(t, 6, 0.84)
    const wipe = at(t, 2.46, 1.16)
    const boundary = pageY + (pageHeight + 16) * wipe
    if (wipe < 1) layer(() => {
      ctx.beginPath()
      ctx.rect(pageX, boundary, pageWidth, pageHeight)
      ctx.clip()
      for (const m of raw.flat()) label(m.text, m.x, m.y, m.size, ink, roman)
    })
    if (wipe === 0) return
    layer(() => {
      ctx.beginPath()
      ctx.rect(pageX, pageY, pageWidth, boundary - pageY)
      ctx.clip()
      typeset.slice(0, 4).forEach((group, i) => {
        fade(i === 2 ? 1 : 1 - at(t, 5.83, 0.27), () => {
          for (const m of group) {
            const rise = i === 2 ? (heading[0].y - 292) * lift : 0
            label(m.text, m.x, m.y - rise, m.size, i === 2 ? teal : ink, roman, m.weight)
          }
        })
      })
    })
    if (wipe < 1) {
      box(pageX, boundary - 14, pageWidth, 28, paper)
      line(pageX, boundary, pageX + pageWidth, boundary, teal, 4)
    }
    underline(textLeft + offset, between(heading[0].y, 292, lift) + 15, headWidth - offset, at(t, 4.55, 0.56))
  }
  function envelope(x, y, color, open) {
    layer(() => {
      ctx.translate(x, y)
      ctx.scale(2.4, 2.4)
      ctx.translate(-18, -14)
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.lineWidth = 1.9
      if (open) {
        const flap = new Path2D('M4 12 17 2l13 10v13H4Z')
        fade(0.15, () => ctx.fill(flap))
        ctx.stroke(flap)
        ctx.fillStyle = paper
        const letter = new Path2D('M8 14V7h18v7')
        ctx.fill(letter)
        ctx.stroke(letter)
        ctx.stroke(new Path2D('m4 12 9 6m17-6-9 6M4 25l13-10 13 10M13 11h8'))
      } else {
        box(3, 6, 28, 19, color, 2)
        ctx.strokeStyle = paper
        ctx.stroke(new Path2D('m4 7 13 10L30 7'))
        circle(30, 6, 6, paper)
        circle(30, 6, 4.6, color)
      }
    })
  }
  const columns = [
    [1015, teal, mint, local('Mark as read', '设为已读')],
    [1565, red, peach, local('Toggle read', '切换已读')]
  ]
  function chart(t) {
    line(textLeft, 448, pageX + pageWidth - 63, 448, faint, 2)
    for (const [x, color, , name] of columns) label(name, x, 411, 50, color, sans, '700', 'center', 354)
    const moments = [7.26, 9, 11]
    const stages = local(['Start', 'Click 1', 'Click 2'], ['初始', '第一次', '第二次'])
    moments.forEach((s, i) => {
      const y = 543 + i * 168
      const p = at(t, s - 0.1, 0.36)
      fade(p, () => label(stages[i], 1290, y + 13, 39, ink, sans, '600', 'center'))
      for (const [x, color, tint] of columns) {
        const read = i === 1 || (i === 2 && color === teal)
        fade(p, () => {
          const bounce = 10 * Math.sin(Math.PI * p)
          if (i === 2) box(x - 183, y - 57 - bounce, 366, 114, tint, 12)
          envelope(x - 97, y - bounce, color, read)
          label(read ? local('Read', '已读') : local('Unread', '未读'),
            x + 43, y + 17 - bounce, 49, i === 2 ? color : ink, sans, '700', 'center', 194)
        })
        if (i === 2) continue
        const q = at(t, moments[i + 1] - 0.59, 0.49)
        if (!q) continue
        const from = y + 49, tip = from + 54 * q
        line(x, from, x, tip, color, 5)
        line(x, tip, x - 13 * q, tip - 14 * q, color, 5)
        line(x, tip, x + 13 * q, tip - 14 * q, color, 5)
      }
    })
  }
  function notices(t) {
    label(blocks[5], textLeft, 312, 55, teal, roman, '700', 'left', maxWidth)
    label(local('Mark as read', '设为已读'), textLeft, 430, 48, ink, sans, '700')
    line(textLeft, 474, pageX + pageWidth - 63, 474, faint, 2)
    const notes = [[13.57, '1', local('Click 1', '第一次')], [14.54, '2', local('Click 2', '第二次')]]
    for (const [s, n, name] of notes) {
      const p = at(t, s - 0.09, 0.34), y = n === '1' ? 594 : 814
      fade(p, () => {
        label(name, textLeft, y + 14, 38, ink, sans, '600')
        envelope(1100, y, teal, true)
        label(local('Read', '已读'), 1163, y + 18, 50, teal, sans, '700')
        box(1350 + 34 * (1 - p), y - 68, 396, 136, peach, 12)
        label(n + local(n === '1' ? ' notification' : ' notifications', ' 条通知'), 1548, y + 18, 48, red, sans, '700', 'center', 350)
      })
    }
  }
  function sheet(t) {
    layer(() => {
      ctx.shadowBlur = 35
      ctx.shadowColor = '#192b2a18'
      ctx.shadowOffsetY = 13
      box(pageX - 3, pageY + 7, pageWidth, pageHeight, '#e3dfd2', 2)
    })
    box(pageX, pageY, pageWidth, pageHeight, paper, 2)
    const more = at(t, 12.78, 0.2)
    fade(1 - more, () => {
      article(t)
      fade(at(t, 6.7, 0.43), () => chart(t))
    })
    fade(at(t, 12.98, 0.22), () => notices(t))
  }
  const captions = [
    [0, local('THE DRAFT', '原稿'), local(['One email.', 'Two clicks.'], ['一封邮件，', '连点两次。']),
      local(['Start with the draft.'], ['从原稿开始。'])],
    [2.6, local('LAYOUT', '排版后'), local(['Same words.', 'More room.'], ['原文不动，', '拉开层次。']),
      local(['The question stands out.'], ['这下能看清问题了。'])],
    [6.28, local('THE FIGURE', '图文成稿'), local(['Follow the', 'second click.'], ['第二次，', '差在哪儿？']),
      local(['One comparison, right', 'where you need it.'], ['就在这句话后面，', '补一张对照图。'])],
    [12.98, local('THE CATCH', '再看一步'), local(['One notice', 'per click?'], ['每点一次，', '都发通知？']),
      local(['The email stays read.', 'Two notifications go out.'], ['邮件仍是已读，', '通知却发了两条。'])],
    [16.3, local('ON YOUR PHONE', '手机成稿'), local(['Put the picture', 'where the', 'question starts.'], ['读到哪儿容易卡住，', '图就画在哪儿。']), ['$layout-article']]
  ]
  function caption(t, idx, cover) {
    const [start, tag, lines, details] = cover
      ? [0, '', local(['One email.', 'Two clicks.'], ['一封邮件，', '连点两次。']), ['$layout-article']]
      : captions[idx]
    const incoming = idx === 0 || cover ? 1 : at(t, start - 0.1, 0.46)
    const outgoing = idx === 4 || cover ? 0 : at(t, captions[idx + 1][0] - 0.32, 0.31)
    const last = idx === 4
    const top = last ? local(280, 340) : 350
    const number = '0' + (idx + 1)
    fade(incoming * (1 - outgoing), () => {
      ctx.translate(0, 40 * (1 - incoming - outgoing))
      const x = left + 94
      if (!cover) label(number, left, top, 40, red, 'Menlo', '700')
      if (!cover) line(left + 61, top - 1, left + 77, top - 30, red, 3)
      if (!cover) label(tag, x, top - 1, 36, red, sans, '700')
      const width = last ? 1024 : 609
      const size = last ? local(136, 114) : local(109, 119)
      const lineHeight = last ? local(155, 153) : 144
      let y = top + 165
      for (const [i, text] of lines.entries()) {
        const emphasis = i === lines.length - 1
        const weight = zh ? '700' : emphasis ? 'italic' : 'normal'
        label(text, left - 4, y, size, emphasis ? teal : ink, roman, weight, 'left', width)
        y += lineHeight
      }
      if (!idx || cover) underline(left + 5, y - lineHeight + 28, local(490, 450), at(t, 0.54, 0.53))
      if (last) {
        const d = at(t, 17.3, 0.64)
        underline(left + 5, y - lineHeight + 28, local(535, 650), d)
        label(details[0], left, y + 8, 53, ink, 'Menlo', '700')
      } else {
        details.forEach((text, i) => label(text, left + 3, y - 30 + i * 59, 43, ink, sans, '500', 'left', width))
      }
    })
  }
  function mobile(t) {
    const { shots, clicks, width, height } = phone
    const shot = shots[clicks.filter(c => t >= c.time).length]
    const h = 799, w = h * width / height, x = 1456 - w / 2, y = 191
    layer(() => {
      ctx.shadowBlur = 54
      ctx.shadowColor = '#132d2b38'
      ctx.shadowOffsetY = 19
      box(x - 16, y - 16, w + 32, h + 32, ink, 58)
    })
    box(x - 8, y - 8, w + 16, h + 16, '#0a1716', 51)
    layer(() => {
      ctx.beginPath()
      ctx.roundRect(x, y, w, h, 44)
      ctx.clip()
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(shot, x, y, w, h)
      for (const c of clicks) {
        const p = at(t, c.time - 0.04, 0.42)
        if (p > 0 && p < 1) {
          fade(1 - p, () => stroke(c.side === 'set' ? teal : red, 4, () => {
            ctx.arc(x + c.x * w / width, y + c.y * h / height, 8 + 43 * p, 0, Math.PI * 2)
          }))
        }
      }
    })
  }
  return (t, cover = false) => {
    box(0, 0, 1920, 1080, cream)
    const brandWidth = label('Folio', left, 110, 87, ink, roman, 'italic 700')
    circle(left + brandWidth + 17, 101, 10, red)
    line(left + 283, 54, left + 283, 111, faint, 2)
    label('Sidelight', left + 319, 96, 41, teal, sans, '600')
    label(local('SYNTHETIC EXAMPLE', '合成案例'), 1812, 95, 32, teal, sans, '600', 'right')
    line(left, 141, 1812, 141, ink, 2)
    const end = at(t, 16.03, 0.33)
    fade(1 - end, () => {
      ctx.translate(68 * end, 0)
      sheet(t)
    })
    const arrive = at(t, 16.35, 0.45)
    if (phone) fade(arrive, () => {
      ctx.translate(0, 65 * (1 - arrive))
      mobile(t)
    })
    if (cover) caption(t, 2, true)
    else captions.forEach((_, i) => caption(t, i, false))
    return canvas
  }
}

module.exports = storyboard
