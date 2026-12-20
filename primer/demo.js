'use strict'
const zh = document.documentElement.lang === 'zh-CN'
const pick = (en, cn) => zh ? cn : en
const choices = document.querySelector('.choices')
const buttons = choices.querySelectorAll('button')
choices.hidden = false
for (const button of buttons) {
  button.onclick = () => {
    for (const item of buttons) {
      const selected = item === button
      item.setAttribute('aria-pressed', String(selected))
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected
    }
  }
}

for (const button of document.querySelectorAll('.copy')) {
  if (!navigator.clipboard?.writeText) continue
  button.hidden = false
  const label = button.textContent
  button.setAttribute('aria-live', 'polite')
  button.onclick = async () => {
    const snippet = button.closest('.snippet')?.querySelector('pre') || document.querySelectorAll('#try pre')[1]
    try {
      await navigator.clipboard.writeText(snippet.textContent)
      button.textContent = pick('Copied', '已复制')
    } catch {
      snippet.scrollIntoView({block:'center'})
      window.getSelection().selectAllChildren(snippet)
      button.textContent = pick('Selected', '已选中')
    }
    setTimeout(() => { button.textContent = label }, 2200)
  }
}
