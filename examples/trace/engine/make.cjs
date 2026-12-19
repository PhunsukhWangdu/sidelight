// Recompute both lessons from first principles. No service or external data.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const validate = require('../../../skills/trace-concept/scripts/validate.cjs')

function lookups(expire) {
  const catalog = new Map([['cup', 7]])
  const copy = new Map()
  let reads = 0
  const steps = []
  const request = 'cup'
  const money = (n) => (n === undefined ? 'Empty' : '$' + n)
  function show(id, label, caption, position, seen, pause = false) {
    const state = [
      seen === undefined ? 'Asking' : money(seen),
      money(copy.get(request)),
      reads === 1 ? '1 read' : reads + ' reads',
    ]
    steps.push({
      id,
      label,
      caption,
      seconds: 6,
      positions: [position],
      state,
      ...(pause ? { pause } : {}),
    })
  }
  for (let i = 0; i < 2; i++) {
    if (!i)
      show(
        'start',
        'A shopper asks for a price.',
        'The shop wants the price of a cup. It checks a nearby copy, called a cache, first.',
        0
      )
    else if (expire) {
      copy.delete(request)
      show(
        'predict',
        'The saved price expires.',
        'The second shopper asks for the same price. Will the database need to answer again?',
        0,
        undefined,
        true
      )
    } else
      show(
        'predict',
        'Same cup. Another read?',
        'A second shopper asks for the same price. Will the database have to answer again?',
        0,
        undefined,
        true
      )
    if (copy.has(request)) {
      show(
        'check',
        'The cache already has the price.',
        'The second lookup can use the saved price. No trip to the database is needed.',
        1
      )
    } else {
      if (i === 1) {
        show(
          'check',
          'An expired copy cannot answer.',
          'The price has disappeared from the cache. The shop has to check the database.',
          1
        )
        const price = catalog.get(request)
        reads++
        show(
          'result',
          'Two shoppers. Two database reads.',
          'The second read also returns ' +
            money(price) +
            '. The only change was when the saved copy expired.',
          2
        )
        break
      }
      show(
        'miss',
        'The cache is empty.',
        'There is no saved price for this cup. The lookup continues to the database.',
        1
      )
      const price = catalog.get(request)
      reads++
      show(
        'read',
        'The database answers.',
        'Reading the original price costs one database read. The cup costs ' + money(price) + '.',
        2
      )
      copy.set(request, price)
      show(
        'fill',
        'Save a copy for next time.',
        'The shop saves the price under the item name. That way it can find the price again.',
        1
      )
    }
    const price = copy.get(request)
    assert.equal(price, catalog.get(request))
    if (!i)
      show(
        'first',
        'The first shopper gets an answer.',
        'The shop shows ' + money(price) + '. The nearby copy stays available for the next shopper.',
        0,
        price
      )
    else
      show(
        'result',
        'Two shoppers. Just one database read.',
        'Both see ' +
          money(price) +
          '. This works while the saved price is still valid. What if it expires?',
        0,
        price
      )
  }
  assert.equal(reads, expire ? 2 : 1)
  return steps
}

function cache() {
  return {
    lang: 'en',
    title: 'Can a copy save a database read?',
    note: 'Model of two lookups for the same cup. The price stays fixed. Change whether the copy expires before the second lookup. The marker shows where each lookup is processed.',
    sources: [
      'Illustrative model. On a miss, fetch the price and save it. On a hit, use the saved copy. Only a fetch counts as a database read.',
    ],
    view: 'route',
    stations: ['Shop', 'Cache', 'Database'],
    objects: ['Lookup'],
    steps: lookups(false),
    poster: 'check',
    comparison: { labels: ['Keep the copy', 'Expire the copy'], steps: lookups(true) },
  }
}

function basis() {
  const x = 3,
    y = 2
  const steps = []
  for (const width of [1, 3]) {
    const runs = x / width
    assert.equal(width * runs, x)
    const goal = [0, 0, x, y]
    const horizontal = [0, 0, width, 0]
    const vertical = [0, 0, 0, 1]
    const positions = [goal, horizontal, vertical]
    if (width === 1) {
      steps.push({
        id: 'units',
        label: '先约定一步有多长。',
        caption: '浅绿色箭头指向目标。粉色箭头向右一格，黄色箭头向上一格。它们各算一步。',
        seconds: 8,
        positions,
      })
      steps.push({
        id: 'count',
        label: '数一数，要走几步？',
        caption:
          '先往右走 ' +
          runs +
          ' 步，再往上走 ' +
          y +
          ' 步。用这两种走法计数，坐标就是 (' +
          runs +
          ', ' +
          y +
          ')。',
        seconds: 7,
        positions,
      })
      steps.push({
        id: 'predict',
        label: '如果向右一步能走三格呢？',
        caption: '目标没动，向上每步还是一格。新的坐标里，第一个数字还会是 ' + runs + ' 吗？',
        seconds: 7,
        positions,
        pause: true,
      })
    } else {
      steps.push({
        id: 'change',
        label: '仍然是同一支箭头。',
        caption:
          '向右一步现在能走 ' +
          width +
          ' 格，走 ' +
          runs +
          ' 步就够了。再向上走 ' +
          y +
          ' 步，新坐标是 (' +
          runs +
          ', ' +
          y +
          ')。',
        seconds: 8,
        positions,
      })
      steps.push({
        id: 'test',
        label: '换了计量的尺子，数字就变了。',
        caption: '这两种基本走法叫作一组基。再试一下，如果向上一步也改成两格，第二个数字会是多少？',
        seconds: 10,
        positions,
      })
      steps.push({
        id: 'answer',
        label: '第二个数字也会变成 1。',
        caption: '向右一步走三格，向上一步走两格，正好到达原来的目标。新坐标是 (1, 1)。',
        seconds: 8,
        positions: [goal, horizontal, [0, 0, 0, 2]],
      })
      steps.at(-2).pause = true
    }
  }
  return {
    lang: 'zh-CN',
    title: '箭头没动，为什么坐标变了？',
    note: '固定背景网格，只改变向右或向上一步的长度。旁边的起点和终点均按背景网格标注，下面的坐标按新步长计算。',
    sources: [
      '可复算的二维向量例子。目标在固定网格上向右 3 格、向上 2 格。两条基向量分别沿横轴和纵轴，各方向的总格数除以每步格数即可得到对应坐标。',
    ],
    view: 'vectors',
    objects: ['目标', '向右一步', '向上一步'],
    steps,
    poster: 'change',
  }
}

const cases = [
  ['cache.json', cache],
  ['basis.zh.json', basis],
]
if (require.main === module) {
  const { frame } = require('../../../skills/trace-concept/scripts/scene.cjs')()
  const html = require('../../../skills/trace-concept/scripts/viewer.cjs')
  require('./typed-array.cjs').build()
  for (const [name, generate] of cases) {
    const output = path.join(__dirname, '../../../skills/trace-concept/samples', name)
    const lesson = generate()
    fs.writeFileSync(output, JSON.stringify(validate(lesson), null, 2) + '\n')
    const stem = path.join(__dirname, name.slice(0, -5))
    fs.writeFileSync(
      stem + '.svg',
      frame(
        lesson,
        lesson.steps.findIndex((s) => s.id === lesson.poster)
      )
    )
    fs.writeFileSync(stem + '.html', html(lesson))
  }
}
module.exports = { cases }
