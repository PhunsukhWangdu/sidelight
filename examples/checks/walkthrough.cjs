// Render a Trace lesson from the same rule tested by pickup.cjs.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const pickup = require('./pickup.cjs')
const validate = require('../../skills/trace-concept/scripts/validate.cjs')
const viewer = require('../../skills/trace-concept/scripts/viewer.cjs')

function lesson(zh) {
  const t = (en, cn) => zh ? cn : en
  const times = ['11:59', '12:00', '12:01']
  const steps = rule => times.map((time, i) => ({
    id: 'ticket' + i, seconds: 4,
    label: t('Pickup on the order day?', '当天能取餐吗？'),
    caption: [
      t('At 11:59 both rules agree. What about noon?', '11:59 下单都能当天取。12:00 整呢？'),
      rule === 'rule'
        ? t('The sign includes noon. The second order is ready today.', '食堂规定包括正午。第二单当天取。')
        : t('The app excludes noon. The second order waits until tomorrow.', '程序要求早于正午。第二单只能明天取。'),
      t('Both rules put 12:01 in Tomorrow. Switch the rule to see which order moves.', '12:01 下单都要等到明天。切换规则，看看哪一单变了。')
    ][i],
    pause: i === 0,
    positions: times.map((stamp,k) => k > i ? 1 : pickup(stamp)[rule] === 'today' ? 0 : 2)
  }))
  return validate({
    lang: t('en','zh-CN'), title: t('Which lunch order has to wait?', '哪笔午餐订单要等到明天？'),
    note: t('Three orders, one clock. Only the wording of the deadline changes.', '三笔订单，共用一块钟。切换规则，只改一个条件。'),
    sources: [t('Fictional lunch desk policy. All orders use the same minute clock.', '虚构的食堂取餐规定。所有订单按同一块钟计时，精确到分钟。')],
    objects: times, view: 'route', stations: t(['Today','Waiting','Tomorrow'],['今天取','待判断','明天取']),
    poster:'ticket1', steps: steps('rule'),
    comparison:{labels:t(['At or before noon','Before noon'],['12 点及以前','早于 12 点']),steps:steps('shortcut')}
  })
}
module.exports = lesson
if (require.main === module) {
  for (const zh of [false,true]) {
    const out = path.resolve(__dirname, '../../docs/folio/samples/noon-trace' + (zh ? '.zh-CN' : '') + '.html')
    fs.writeFileSync(out, viewer(lesson(zh)))
  }
}
