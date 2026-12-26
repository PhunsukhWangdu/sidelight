'use strict'
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { esc, literal, prose } = require('./source.cjs')
const css = readFileSync(join(__dirname, 'article.css'), 'utf8')
const policy = "default-src 'none'; style-src 'unsafe-inline' 'self'; img-src 'self' data:"

// Keep existing section numbers, including articles with a numbered series
// followed by an unnumbered conclusion.
const numbered = /^(?:\d{1,3}(?:\s|[、.．:：)）|｜-])|第[一二三四五六七八九十百\d]+[章节条]|[一二三四五六七八九十]+、)/u

function contents(doc, sections, marked) {
  const title = doc.lang === 'zh-CN' ? '本文目录' : 'In this article'
  const existing = doc.blocks.some(b => b.source.split('\n', 1)[0].replace(/^[#*【\s]+|[】*：:\s]+$/g, '') === title)
  if (sections.length < 3 || existing) return
  const items = sections.map(h => h.text)
  const html = `<section class="contents"><strong>${title}</strong><ol${marked ? ' class="numbered"' : ''}>${items.map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>\n`
  const rows = items.map((item, i) => (marked ? '' : (i + 1) + '. ') + literal(item))
  const markdown = `<!-- folio:contents -->\n**${title}**\n\n${rows.join(marked ? '  \n' : '\n')}\n<!-- /folio:contents -->\n\n`
  return { html, markdown }
}

function pages(doc, plan, files) {
  const zh = doc.lang === 'zh-CN'
  const accent = plan.accent || '#006e63'
  const sections = doc.headings.filter(h => h.tag === 'h2')
  const marked = sections.some(h => numbered.test(h.text))
  const toc = contents(doc, sections, marked)
  const lines = [...doc.lines]
  let body = '', count = 0
  for (const [index, b] of doc.blocks.entries()) {
    if (toc && sections[0].id === b.id) {
      body += toc.html
      lines[b.group[0].map[0]] = toc.markdown + lines[b.group[0].map[0]]
    }
    let chunk = doc.render(b.group)
    chunk = chunk.replace(/<table>/g, '<div class="scroll" tabindex="0"><table>').replace(/<\/table>/g, '</table></div>')
      .replace(/<pre>/g, '<pre tabindex="0">')
    if (index === 1 && b.kind === 'paragraph' && doc.blocks[0].kind === 'heading') chunk = chunk.replace('<p>', '<p class="lead">')
    if (marked && b.kind === 'heading') chunk = chunk.replace('<h2 ', '<h2 class="numbered" ')
    body += `<div id="${b.id}" data-block="${b.id}">${chunk}</div>\n`
    for (const item of b.figures || []) {
      const label = (zh ? '图 ' : 'Fig. ') + (++count)
      const alt = prose(item.alt), caption = prose(item.caption)
      body += `<figure id="fig-${item.id}"><img src="${item.file}" alt="${esc(alt)}"><figcaption><b>${label}</b> ${esc(caption)}</figcaption></figure>\n`
      lines[(b.insertAt ?? b.to) - 1] += `\n\n<!-- folio:${item.id} -->\n![${literal(alt)}](${item.display})\n\n*${label} · ${literal(caption)}*\n<!-- /folio:${item.id} -->\n`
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
}

module.exports = { pages }
