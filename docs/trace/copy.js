for (const b of document.querySelectorAll('.copy')) b.onclick=async()=>{
  const code=b.previousElementSibling, label=b.textContent, zh=document.documentElement.lang==='zh-CN'
  try {
    await navigator.clipboard.writeText(code.textContent)
    b.textContent=zh?'已复制':'Copied'
  } catch {
    const range=document.createRange()
    range.selectNodeContents(code)
    const sel=window.getSelection()
    sel.removeAllRanges()
    sel.addRange(range)
    b.textContent=zh?'已选中':'Selected'
  }
  setTimeout(()=>b.textContent=label,1700)
}
