'use strict'

const chinese = document.documentElement.lang === 'zh-CN'
const label = (en, zh) => chinese ? zh : en

// Both versions of the last sentence are part of this simulated example.
const revise = document.getElementById('revise')
const route = document.getElementById('route')
const firstVersion = route.textContent
const correction = document.getElementById('correction-note')
const revisionStatus = document.getElementById('revision-status')
revise.addEventListener('click', () => {
  const apply = correction.hidden
  correction.hidden = !apply
  route.textContent = apply ? route.dataset.revised : firstVersion
  route.classList.toggle('revised', apply)
  revise.setAttribute('aria-expanded', String(apply))
  revise.textContent = apply ? label('Show original', '查看初稿') : label('Add a correction', '补一条更正')
  revisionStatus.textContent = apply ? label('Only the last sentence changed.', '只改了最后一句。') : label('See which sentence changes.', '看看哪一句会变。')
  if (apply && correction.getBoundingClientRect().bottom > window.innerHeight) correction.scrollIntoView({ block: 'nearest' })
})

const evidence = document.getElementById('evidence')
for (const link of document.querySelectorAll('[data-notes]')) {
  link.setAttribute('aria-haspopup', 'dialog')
  link.addEventListener('click', event => {
    event.preventDefault()
    for (const note of evidence.querySelectorAll('section')) {
      note.hidden = !link.dataset.notes.includes(note.id.slice(-1))
      for (const detail of note.querySelectorAll('details')) detail.open = false
    }
    evidence.showModal()
    evidence.scrollTop = 0
  })
}
evidence.querySelector('.next').addEventListener('click', () => evidence.close())

const film = document.getElementById('film')
const video = film.querySelector('video')
document.querySelector('.watch').addEventListener('click', () => {
  film.showModal()
  // If playback is blocked, the native controls remain available.
  video.play().catch(() => {})
})
film.addEventListener('close', () => video.pause())

for (const modal of [evidence, film]) {
  modal.querySelector('.close').addEventListener('click', () => modal.close())
  modal.addEventListener('click', event => {
    const box = modal.getBoundingClientRect()
    if (event.target === modal &&
        (event.clientX < box.left || event.clientX > box.right ||
         event.clientY < box.top || event.clientY > box.bottom)) modal.close()
  })
}

// This fixed example checks a literal sentence against the edited excerpt.
const draft = document.getElementById('draft')
const caveat = document.getElementById('caveat')
const edit = document.getElementById('edit')
const result = document.getElementById('result')
function checkDraft() {
  const found = draft.textContent.includes(caveat.textContent)
  result.classList.toggle('found', found)
  result.textContent = found
    ? label('K012 · Billing caveat found.', 'K012 · 已找回计费限定。')
    : label('K012 · Missing the caveat on caching and the client.', 'K012 · 漏了缓存和客户端对计费的影响。')
  edit.textContent = found ? label('Remove caveat', '删掉限定句') : label('Restore sentence', '找回原句')
}
edit.addEventListener('click', () => {
  if (caveat.isConnected) {
    draft.style.minHeight = draft.offsetHeight + 'px'
    caveat.remove()
    edit.textContent = label('Check this draft', '检查草稿')
    result.textContent = ''
  } else {
    if (result.textContent) {
      draft.append(caveat)
      draft.style.minHeight = ''
    }
    checkDraft()
  }
})

for (const button of document.querySelectorAll('.copy')) {
  const text = button.previousElementSibling
  const status = button.querySelector('span')
  let timer
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text.textContent)
      status.textContent = label('Copied', '已复制')
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(text)
      const copied = document.execCommand('copy')
      status.textContent = copied ? label('Copied', '已复制') : label('Copy selection', '请复制选中内容')
    }
    clearTimeout(timer)
    timer = setTimeout(() => { status.textContent = label('Copy', '复制') }, 2200)
  })
}
