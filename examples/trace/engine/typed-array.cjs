// A view and its backing storage should occupy the same pixels.
// This one-off diagram keeps that relationship visible without inventing a journey.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

function experiment(next = 42) {
  assert.ok(Number.isInteger(next) && next >= 0 && next <= 255)
  const a = new Uint8Array([3, 7, 9])
  const view = a.subarray(1)
  const copy = a.slice(1)
  const before = Array.from(a)
  assert.deepEqual([...view], [...copy])
  assert.equal(view.buffer, a.buffer)
  assert.notEqual(copy.buffer, a.buffer)
  a[1] = next
  assert.equal(view[0], next)
  assert.equal(copy[0], before[1])
  return { before, after: [...a], view: [...view], copy: [...copy] }
}
function diagram(zh = false) {
  const { before, after, view, copy } = experiment()
  const say = (en, cn) => (zh ? cn : en)
  const white = '#eff6e9',
    muted = '#b7d0c7',
    mint = '#a6f9d0',
    pink = '#ff9dbb',
    ink = '#0a1a1b'
  const title = say('Which result sees the edit?', '只改原数组，谁会跟着变？')
  const intro = say(
    'Start both results at index 1, the second byte. Then edit that byte in the original.',
    '两种方法都从下标 1 开始取值，也就是第二个字节。取完后，只修改原数组里的这个字节。'
  )
  const alt = say(
    'The view shares the last two bytes of a. It shows 42 and 9. The copy still shows 7 and 9.',
    '视图与原数组共用最后两个字节，读到 42 和 9。副本里仍然是 7 和 9。'
  )
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720" role="img"><title>' +
      title +
      '</title><desc>' +
      alt +
      '</desc>',
  ]
  function box(x, y, w, h, r, color, border = 'none', line = 2) {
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
        color +
        '" stroke="' +
        border +
        '" stroke-width="' +
        line +
        '"/>'
    )
  }
  function text(
    x,
    y,
    str,
    size,
    color = white,
    bold = false,
    font = 'Arial, Helvetica, DejaVu Sans, Hiragino Sans GB, Noto Sans CJK SC, Microsoft YaHei, sans-serif',
    anchor = 'start'
  ) {
    svg.push(
      '<text x="' +
        x +
        '" y="' +
        y +
        '" font-size="' +
        size +
        '" font-family="' +
        font +
        '" fill="' +
        color +
        '" font-weight="' +
        (bold ? 700 : 400) +
        '" text-anchor="' +
        anchor +
        '">' +
        str +
        '</text>'
    )
  }
  function code(x, y, str, color = white, size = 25) {
    text(x, y, str, size, color, false, 'Menlo, DejaVu Sans Mono, Consolas, monospace')
  }
  function cell(x, num, color) {
    box(x, 367, 110, 100, 14, color || '#24403e')
    text(x + 55, 435, num, 52, color ? ink : white, true, undefined, 'middle')
  }
  box(0, 0, 1280, 720, 0, ink)
  text(58, 59, 'Trace', 30, mint, true)
  code(178, 58, '/  JavaScript   +   Uint8Array', muted, 19)
  text(58, 129, title, 49, white, true)
  text(58, 179, intro, zh ? 24 : 26, muted)
  svg.push('<g id="initialise">')
  box(58, 216, 1164, 78, 14, '#142f2d')
  code(83, 265, 'const a = new Uint8Array([' + before.join(', ') + '])', white, 27)
  text(752, 264, say('Later', '随后'), 23, pink, true)
  code(879, 265, 'a[1] = ' + after[1], pink, 28)
  svg.push('</g><g id="shared-storage">')
  text(59, 343, say('Original bytes', '原数组里的字节'), 25, white, true)
  after.forEach((num, i) => cell(58 + i * 127, num, i === 1 ? mint : null))
  box(174, 356, 259, 122, 20, 'none', mint, 3)
  svg.push('<path d="M303 478v31H58" fill="none" stroke="' + mint + '" stroke-width="3"/>')
  code(58, 556, 'view = a.subarray(1)', mint, 29)
  text(58, 610, say('A window onto the same bytes', '视图与原数组共用这两个字节'), 27, white, true)
  text(
    58,
    655,
    say(
      'The view now reads ' + view.join(' and ') + '.',
      '原数组一改，视图读到的也变成了 ' + view.join(' 和 ') + '。'
    ),
    24,
    muted
  )
  svg.push('</g><g id="copied-storage">')
  svg.push('<path d="M641 327V659" stroke="#33534e" stroke-width="2"/>')
  text(711, 343, say('Separate bytes', '新开辟的字节'), 25, white, true)
  copy.forEach((num, i) => cell(711 + i * 127, num, i === 0 ? pink : null))
  svg.push('<path d="M711 479v10h237v-10" fill="none" stroke="' + pink + '" stroke-width="3"/>')
  code(711, 556, 'copy = a.slice(1)', pink, 29)
  text(711, 610, say('A snapshot taken before the edit', '副本保存了修改前的值'), 27, white, true)
  text(
    711,
    655,
    say(
      'The copy still reads ' + copy.join(' and ') + '.',
      '原数组改了，副本里仍然是 ' + copy.join(' 和 ') + '。'
    ),
    24,
    muted
  )
  svg.push('</g></svg>')
  return svg.join('')
}
function build() {
  for (const zh of [false, true])
    fs.writeFileSync(path.join(__dirname, zh ? 'typed-array.zh.svg' : 'typed-array.svg'), diagram(zh))
}
if (require.main === module) build()
module.exports = { diagram, experiment, build }
