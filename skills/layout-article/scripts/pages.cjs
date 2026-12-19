'use strict'
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { esc, literal } = require('./source.cjs')
const css = readFileSync(join(__dirname, 'article.css'), 'utf8')
const policy = "default-src 'none'; style-src 'unsafe-inline' 'self'; img-src 'self' data:"

// Copy the article only, with its formatting carried on each element.
function wechat(doc, html, accent) {
  const zh = doc.lang === 'zh-CN'
  const styles = {
    h1: 'font-size:26px;line-height:1.4;margin:16px 0',
    h2: 'font-size:21px;line-height:1.5;margin:32px 0 12px;color:' + accent,
    h3: 'font-size:18px;margin:24px 0 10px', a: 'color:' + accent,
    p: 'font-size:17px;line-height:1.9;text-wrap:pretty;line-break:strict;margin:0 0 19px',
    img: 'display:block;max-width:100%;height:auto;margin:auto',
    figure: 'margin:24px 0', figcaption: 'font-size:14px;line-height:1.6;color:#52635d;margin:9px 0 0',
    blockquote: 'padding-left:14px;border-left:3px solid ' + accent + ';margin:24px 0;color:#39534d',
    pre: 'padding:12px;background:#eef3f1;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px',
    table: 'border-collapse:collapse;width:100%;table-layout:fixed;font-size:14px',
    th: 'padding:5px;border:1px solid #ccd8d3', td: 'padding:5px;border:1px solid #ccd8d3'
  }
  const content = html.replace(/<(h[123]|p|img|figure|figcaption|blockquote|pre|table|th|td|a)(?=[ >])([^>]*)>/g,
    (_, tag, attrs) => `<${tag} style="${styles[tag]};${attrs.match(/ style="([^"]*)"/)?.[1] || ''}"${attrs.replace(/ style="[^"]*"/, '')}>`)
  return `<!doctype html><html lang="${doc.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}; script-src 'unsafe-inline'"><title>${esc(doc.title)}</title>
<body style="max-width:640px;margin:auto;padding:18px;font:15px/1.7 sans-serif;color:#36504a">
<aside>${zh ? '仅浏览器预览，尚未在公众号后台粘贴验收。图片请在编辑器内重新上传，逐一复核样式、链接和脚注。' : 'Browser preview only. Pasting into WeChat has not been verified. Re-upload images and check styles, links and notes in the editor.'}
<button type="button" style="padding:9px 15px;margin:10px 0">${zh ? '复制正文' : 'Copy article'}</button><span role="status"></span></aside>
<article style="color:#192d2a;line-height:1.85;font-size:17px;overflow-wrap:anywhere">${content}</article>
<script>
document.querySelector('button').onclick = () => {
  const range = document.createRange(), selection = window.getSelection()
  range.selectNodeContents(document.querySelector('article'))
  selection.removeAllRanges()
  selection.addRange(range)
  const ok = document.execCommand('copy')
  document.querySelector('[role=status]').textContent = ok ? '${zh ? '已复制' : 'Copied'}' : '${zh ? '已选中，请手动复制' : 'Selected. Copy manually.'}'
}
</script></body></html>\n`
}

function pages(doc, plan, files) {
  const zh = doc.lang === 'zh-CN'
  const accent = plan.accent || '#006e63'
  const sections = doc.headings.filter(h => h.tag === 'h2')
  const toc = sections.length < 3 || doc.style === 'story' ? '' :
    `<nav><strong>${zh ? '本文目录' : 'In this article'}</strong>${sections.map(h => `<a href="#${esc(h.anchor)}">${esc(h.text)}</a>`).join('')}</nav>`
  const lines = [...doc.lines]
  let body = '', count = 0
  for (const [index, b] of doc.blocks.entries()) {
    if (sections[0]?.id === b.id) body += toc
    let chunk = doc.render(b.group)
    chunk = chunk.replace(/<table>/g, '<div class="scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>')
      .replace(/<pre>/g, '<pre tabindex="0">')
    if (index === 1 && b.kind === 'paragraph' && doc.blocks[0].kind === 'heading') chunk = chunk.replace('<p>', '<p class="lead">')
    body += `<div id="${b.id}" data-block="${b.id}">${chunk}</div>\n`
    for (const item of b.figures || []) {
      const label = (zh ? '图 ' : 'Fig. ') + (++count)
      body += `<figure id="fig-${item.id}"><img src="${item.file}" alt="${esc(item.alt)}"><figcaption><b>${label}</b> ${esc(item.caption)}</figcaption></figure>\n`
      lines[(b.insertAt ?? b.to) - 1] += `\n\n<!-- folio:${item.id} -->\n![${literal(item.alt)}](${item.display})\n\n*${label} · ${literal(item.caption)}*\n<!-- /folio:${item.id} -->\n`
    }
  }
  body += doc.render(doc.tail)
  files['article.md'] = lines.join('\n')
  files['index.html'] = `<!doctype html>
<html lang="${doc.lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<title>${esc(doc.title)}</title><style>:root{--accent:${accent}}\n${css}</style>
<link rel="stylesheet" href="overrides.css"></head>
<body class="${doc.style}"><main><article>${body}</article></main></body></html>\n`
  const custom = files['overrides.css'].toString().replace(/<\/style/gi, '')
  const portable = files['index.html'].replace('<link rel="stylesheet" href="overrides.css">', () => '<style>' + custom + '</style>')
  files['reader.html'] = portable.replace(/<img src="([^"]+)"/g, (tag, url) => {
    const src = decodeURIComponent(url).replace(/^\.\//, '')
    const bytes = files[src]
    if (!bytes) throw Error('Cannot embed local image in reader.html')
    const ext = src.split('.').pop().toLowerCase()
    const mime = ext === 'svg' ? 'svg+xml' : ext === 'jpg' ? 'jpeg' : ext
    return '<img src="data:image/' + mime + ';base64,' + bytes.toString('base64') + '"'
  })
  files['wechat.html'] = wechat(doc, body.replace(/<nav>.*?<\/nav>/gs, ''), accent)
    .replace(/src="(figures\/[^"]+)\.svg"/g, (tag, base) =>
      files[base + '.png'] ? 'src="' + base + '.png"' : tag)
}

module.exports = { pages }
