'use strict'
const zh = document.documentElement.lang === 'zh-CN'
const pick = (en, cn) => zh ? cn : en
for (const button of document.querySelectorAll('.copy')) {
  if (!navigator.clipboard?.writeText) continue
  button.hidden = false
  const label = button.textContent
  button.setAttribute('aria-live', 'polite')
  button.onclick = async () => {
    const snippet = document.getElementById(button.dataset.copy)
    try {
      await navigator.clipboard.writeText(snippet.textContent)
      button.textContent = pick('Copied', '已复制')
    } catch {
      const parent = snippet.closest('details')
      if (parent) parent.open = true
      snippet.scrollIntoView({block:'center'})
      window.getSelection().selectAllChildren(snippet)
      button.textContent = pick('Selected', '已选中')
    }
    setTimeout(() => { button.textContent = label }, 2200)
  }
}

const video = document.querySelector('#film video')
const play = document.querySelector('.play')
play.hidden = false
video.controls = false
video.addEventListener('play', () => { video.controls = true })
video.addEventListener('click', () => {
  if (!video.controls) play.click()
})
play.onclick = () => {
  video.controls = true
  if (video.paused) video.play().catch(() => { video.focus() })
  else video.pause()
}
video.onplay = () => { play.textContent = pick('Pause', '暂停播放') }
video.onpause = () => { play.textContent = pick('▶ Watch the 30s overview', '▶ 30 秒看懂怎么用') }
