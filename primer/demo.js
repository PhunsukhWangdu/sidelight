'use strict'
const zh = document.documentElement.lang === 'zh-CN'
const pick = (en, cn) => zh ? cn : en
const $ = selector => document.querySelector(selector)
const rows = $('#steps')
const next = $('#next')
const names = [
  [pick('Mark as read', '设为已读'), pick('Toggle read status', '切换已读')],
  [pick('Set to 30', '设为 30'), pick('Add 5', '增加 5')]
]
const cols = [pick('Start', '起初'), pick('Tap 1', '第一下'), pick('Tap 2', '第二下')]
let volume, counts, upper

function cell(row, step) {
  return rows.children[row + 1].children[step + 1]
}

function flag(read) {
  const outline = read
    ? '<path d="M3 18 24 3l21 15v22H3ZM3 18l21 14 21-14M3 40l16-11m10 0 16 11"/><path fill="#a9efd3" d="M10 22V12h28v10L24 32Z"/><path d="M16 18h16m-16 5h10"/>'
    : '<path d="M3 10h42v30H3ZM3 11l21 16 21-16M3 40l15-16m12 0 15 16"/><circle fill="#215ac8" stroke="#fffdf6" stroke-width="3" cx="43" cy="10" r="8"/>'
  return '<svg aria-hidden="true" viewBox="0 0 53 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round">' + outline + '</svg>' + (read ? pick('Read', '已读') : pick('Unread', '未读'))
}

function result(row, step, value) {
  const box = cell(row, step)
  box.innerHTML = volume ? '<b>' + value + '</b>' : flag(value)
  box.className = 'value' + (step === 2 ? ' last' : '')
  box.setAttribute('aria-label', cols[step] + ' ' + box.textContent)
}

function feedback(copy, action = '') {
  $('#hint').textContent = copy
  next.hidden = !action
  next.textContent = action
}

function act(row) {
  if (volume) {
    if (counts.some(Boolean)) return
    counts[row] = 1
    rows.querySelectorAll('button').forEach((button, n) => {
      button.setAttribute('aria-disabled', 'true')
      button.classList.toggle('chosen', row === n)
    })
    for (let step = 1; step <= 2; step++) {
      result(0, step, 30)
      result(1, step, 20 + step * 5)
    }
    feedback((row ? pick('Compare each row. ', '看同一行。') : pick('Yes. ', '答对了。')) +
      pick('Set to 30 always gives 30. Add 5 goes from 25 to 30.', '设为 30，每次都是 30。增加 5，先到 25，再到 30。'),
      pick('What about 100?', '如果已经是 100？'))
    return
  }
  if (counts[row] === 2) return
  const step = ++counts[row]
  const read = row === 0 || step === 1
  result(row, step, read)
  const button = rows.children[row + 1].querySelector('button')
  if (step === 2) button.setAttribute('aria-disabled', 'true')
  if (counts.every(n => n === 2)) {
    feedback(pick('Mark as read leaves it read every time. We call that idempotent for this flag. Toggle brings the blue dot back.', '设为已读，点多少次都保持已读。这种效果叫幂等。切换则会把小蓝点点回来。'), pick('Try volume →', '换道题 →'))
  } else {
    const state = cell(row, step).textContent
    feedback(names[0][row] + ' · ' + cols[step] + ' → ' + state +
      (step === 1 ? pick('. Tap it again.', '。再点同一个。') : pick('. Now try the other row.', '。再试另一行。')))
  }
}

function start(isVolume) {
  counts = [0, 0]
  upper = false
  volume = isVolume
  $('.issue').textContent = volume ? '02 / 02' : '01 / 02'
  $('#task').textContent = volume ? pick('Which keeps the first result?', '哪个第二下不变？') : pick('Tap each button twice.', '两个按钮，各点两下。')
  $('#assume').textContent = volume
    ? pick('Start at 20 each time. Pick the button that gives the same volume on both taps.', '都从音量 20 开始。选一个连按两次后音量和第一次相同的按钮。')
    : pick('Same unread message. Both taps work. No other changes.', '同一封未读邮件。两次都生效，中间没人动它。')
  rows.innerHTML = '<div class="headers"><span></span>' + cols.map(label => '<span>' + label + '</span>').join('') + '</div>'
  names[Number(volume)].forEach((name, row) => {
    const line = document.createElement('div')
    line.className = 'line'
    line.innerHTML = '<button>' + name + '</button>' + '<span></span>'.repeat(3)
    rows.append(line)
    line.querySelector('button').onclick = () => act(row)
    result(row, 0, volume ? 20 : false)
    for (let step = 1; step <= 2; step++) {
      cell(row, step).textContent = '?'
      cell(row, step).className = 'pending'
    }
  })
  feedback(volume ? pick('Predict both numbers in each row before you choose.', '先想好每行的两个数，再做选择。') : pick('Watch the blue dot after each tap.', '留意每次点击后的小蓝点。'))
}

next.onclick = () => {
  if (volume && !upper) {
    upper = true
    $('#task').textContent = pick('Now start at the limit.', '现在，换个起点。')
    $('#assume').textContent = pick('Volume tops out at 100. Can one tie prove the rule?', '音量最高 100。碰巧一样，够下结论吗？')
    for (let step = 0; step <= 2; step++) {
      result(0, step, step ? 30 : 100)
      result(1, step, 100)
    }
    feedback(pick('No. The ceiling hides the change. Starting at 20 still gives 25, then 30.', '不够。上限挡住了变化。从 20 开始，25 和 30 仍是反例。'), pick('Start over ↺', '再试一次 ↺'))
  } else {
    start(!volume)
    rows.querySelector('button').focus({preventScroll:true})
  }
}
$('#reset').onclick = () => start(false)
start(false)
$('#practice').classList.add('ready')

for (const button of document.querySelectorAll('.copy')) {
  if (!navigator.clipboard?.writeText) continue
  button.hidden = false
  const label = button.textContent
  button.setAttribute('aria-live', 'polite')
  button.onclick = async () => {
    const snippet = button.previousElementSibling
    try {
      await navigator.clipboard.writeText(snippet.textContent)
      button.textContent = pick('Copied', '已复制')
    } catch {
      window.getSelection().selectAllChildren(snippet)
      button.textContent = pick('Selected', '已选中')
    }
    setTimeout(() => { button.textContent = label }, 2200)
  }
}
