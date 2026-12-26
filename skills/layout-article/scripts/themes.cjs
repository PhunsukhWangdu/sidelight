'use strict'

const sans = 'Avenir Next, Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif'
const serif = 'Georgia, Songti SC, Noto Serif CJK SC, Microsoft YaHei, serif'

// Foreground ink is for the canvas. Panels, tints and highlights take dark text.
const themes = {
  press: {
    page: '#faf4e5', ink: '#14213b', panel: '#fffefb', accent: '#234bc1', tint: '#dce7ff',
    highlight: '#ffc442', rule: '#14213b', stroke: 1.7, radius: 2, font: sans
  },
  blueprint: {
    page: '#102c43', ink: '#f3fbff', panel: '#eefaff', accent: '#085674', tint: '#cae7fa',
    highlight: '#68edcf', rule: '#78bdd9', stroke: 1, radius: 0,
    font: 'Arial, PingFang SC, Microsoft YaHei, Noto Sans CJK SC, sans-serif'
  },
  journal: {
    page: '#fcf7f0', ink: '#382b31', panel: '#fffefd', accent: '#7a3242', tint: '#f2ded6',
    highlight: '#dbebdc', rule: '#ad9186', stroke: 0.9, radius: 9, font: serif
  },
  field: {
    page: '#fcf5df', ink: '#183e31', panel: '#fffff6', accent: '#953913', tint: '#dfebcf',
    highlight: '#f6cb6c', rule: '#698267', stroke: 1.1, radius: 2, font: serif
  },
  studio: {
    page: '#fff8fd', ink: '#231933', panel: '#ffffff', accent: '#6724ad', tint: '#e9defd',
    highlight: '#ffbbcd', rule: '#a48aba', stroke: 1.2, radius: 13, font: sans
  },
  terminal: {
    page: '#171923', ink: '#f3f5fa', panel: '#ebeff2', accent: '#46348a', tint: '#d3d0fc',
    highlight: '#c4f693', rule: '#8e97ad', stroke: 1, radius: 3, font: sans
  },
  metro: {
    page: '#fff8ea', ink: '#0e2847', panel: '#ffffff', accent: '#1047b9', tint: '#c5ece5',
    highlight: '#ffbe9c', rule: '#385774', stroke: 1.3, radius: 7, font: sans
  }
}
const defaults = { essay: 'journal', tutorial: 'blueprint', story: 'press' }
function selectTheme(title, style) {
  const topics = [
    ['metro', /并行|协作|交接|工作流|路线|调度|\b(?:workflows?|transit|parallel)\b/i],
    ['terminal', /调试|报错|回归|日志|终端|测试|\b(?:debug(?:ging)?|shell|tests?|testing)\b/i],
    ['field', /观察|手记|实验|笔记|复盘|\b(?:field notes|experiments?|retrospectives?)\b/i],
    ['studio', /设计|产品|访谈|创作|排版|\b(?:design|interviews?|products?)\b/i]
  ]
  return topics.find(([, words]) => words.test(title))?.[0] || defaults[style]
}

function options(plan, style) {
  if (typeof style !== 'string' || !Object.hasOwn(defaults, style)) throw Error('Unknown article style')
  const theme = plan.theme ?? defaults[style]
  if (typeof theme !== 'string' || !Object.hasOwn(themes, theme)) throw Error('Unknown figure theme')
  return { theme, accent: plan.accent ?? themes[theme].accent }
}

// Distinguish the drawing surface, type, heading placement and paper furniture.
function heading(lines, { theme, box, path, text, depth, ink, rule, brand, highlight, page, tint }, type) {
  const h = depth(lines, 20)
  const y = 16 + h
  switch (theme) {
    case 'terminal':
      box(0, 0, 360, 20, '#333646')
      ;['#ff908b', '#ffd181', highlight].forEach((c, i) => box(12 + i * 13, 7, 6, 6, c, 'none', 3))
      path('M16 34l7 6 -7 6M27 46h8', highlight, 'none', 2.2)
      text(lines, 43, 28 + h / 2, 20, ink, 'start', 700)
      path(`M14 ${h + 35}H346`, rule, 'none', 0.8)
      return h + 49
    case 'metro':
      if (type === 'cycle' || type === 'gate') {
        text(lines, 180, 10 + h / 2, 20, ink, 'middle', 700)
        path(`M14 ${y + 4}H346`, '#00776c', 'none', 3)
        for (const x of [14, 180, 346]) box(x - 5, y - 1, 10, 10, page, ink, 5)
        return y + 22
      }
      if (type === 'brief' || type === 'matrix') {
        const color = type === 'brief' ? brand : '#00776c'
        path(`M21 0V${y + 4}H346`, color, 'none', 2)
        box(14, 3 + h / 2, 14, 14, page, color, 7)
        box(18, 7 + h / 2, 6, 6, color, 'none', 3)
        text(lines, 39, 10 + h / 2, 20, ink, 'start', 700)
        return y + 22
      }
      if (type === 'timeline') {
        text(lines, 15, 12 + h / 2, 20, ink, 'start', 700)
        path(`M332 0V${h + 12}l-10 10H14`, brand, 'none', 3)
        box(326, 6 + h / 2, 12, 12, highlight, ink, 6)
        return y + 22
      }
      path(`M0 13H17L27 23V${h + 9}L38 ${y + 4}H360`, brand, 'none', 5)
      path('M0 26H11L27 42', '#008679', 'none', 4)
      path(`M0 ${y + 4}H26L35 ${y - 5}`, '#e34e20', 'none', 4)
      box(20, 20, 14, 14, page, ink, 7)
      text(lines, 45, 10 + h / 2, 20, ink, 'start', 700)
      return y + 22
    case 'studio':
      box(0, 0, 360, h + 22, brand, 'none', 0)
      box(292, -13, 82, 82, highlight, 'none', 41)
      box(311, 6, 44, 44, brand, 'none', 22)
      path(`M285 0v${h + 22}`, tint, 'none', 1)
      box(285, h + 22, 75, 56, page, 'none', 0)
      text(lines, 16, 11 + h / 2, 20, '#ffffff', 'start', 700)
      return h + 38
    case 'field':
      for (let x = 20; x < 350; x += 20) box(x, 6, 5, 5, '#d0c7ab', 'none', 2.5)
      text(lines, 180, 19 + h / 2, 20, ink, 'middle', 700)
      path(`M14 ${h + 25}H346m0 3H14`, ink, 'none', 0.8)
      box(176, h + 22, 8, 8, brand, 'none', 4)
      return h + 42
    case 'press':
      box(0, 0, 360, 5, ink)
      box(0, 0, 108, 5, brand)
      box(108, 0, 42, 5, highlight)
      break
    case 'blueprint':
      for (let i = 12; i < 360; i += 16) path(`M${i} 0v${y + 5}`, '#244860', 'none', 0.6)
      for (let i = 10; i < y; i += 16) path(`M0 ${i}h360`, '#244860', 'none', 0.6)
      break
  }
  const centered = theme === 'journal'
  text(lines, centered ? 180 : 16, 13 + h / 2, 20, ink, centered ? 'middle' : 'start', 700)
  path(`M14 ${y + 6}H346`, theme === 'blueprint' ? highlight : rule)
  return y + 20
}

module.exports = { themes, options, selectTheme, heading }
