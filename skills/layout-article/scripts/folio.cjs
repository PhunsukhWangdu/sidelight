#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { parseArgs } = require('node:util')
const { spawnSync } = require('node:child_process')
const { zipSync } = require('fflate')
const { parse, hash } = require('./source.cjs')
const { draw, prepare, previous } = require('./assets.cjs')
const { pages } = require('./pages.cjs')

function register(doc, records) {
  const zh = doc.lang === 'zh-CN'
  const heading = zh ? '# 配图清单' : '# Figure register'
  const status = zh ? '文件状态仅指构建结果。图意、字形和平台效果需另行核验。' :
    'Status covers file preparation only. Check meaning, glyphs and platform rendering separately.'
  const items = records.map(r => {
    const file = r.file ? `[${r.file}](${encodeURI(r.file)})` : '—'
    const png = r.display && r.display !== r.file ? ' · [PNG](' + r.display + ')' : ''
    return `## ${r.id} · ${r.after}\n\n${r.purpose}\n\n${zh ? '来源' : 'Source'} · ${r.source}  \n${file}${png} · ${r.status}`
  })
  if (!items.length) items.push(zh ? '保留纯文字。' : 'Text only.')
  return [heading, status, ...items, ...doc.warnings.map(w => '- ' + w)].join('\n\n') + '\n'
}

function printPDF(command, out) {
  const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'folio-print-'))
  const target = path.resolve(out, 'article.pdf')
  try {
    const result = spawnSync(command, ['--headless', '--disable-gpu', '--disable-background-networking',
      '--no-first-run', '--no-default-browser-check', '--user-data-dir=' + profile, '--no-pdf-header-footer',
      '--print-to-pdf=' + target, require('node:url').pathToFileURL(path.resolve(out, 'index.html')).href],
    { timeout: 45000, stdio: 'ignore' })
    if (result.status !== 0 || !fs.existsSync(target)) throw Error('PDF export failed. Verify Chrome and choose a new output folder.')
    return fs.readFileSync(target)
  } finally {
    fs.rmSync(profile, { recursive: true, force: true })
  }
}

function writeFiles(out, files) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true })
  fs.mkdirSync(out)
  for (const [name, data] of Object.entries(files)) {
    const dest = path.join(out, name)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, data, { flag: 'wx' })
  }
}

function main() {
  if (typeof parseArgs !== 'function') throw Error('Folio needs Node.js 18.3 or later. Check node --version.')
  const { positionals: [action, file, out, extra], values } = parseArgs({
    allowPositionals: true, options: Object.fromEntries(['plan', 'previous', 'style', 'theme', 'accent', 'pdf'].map(k => [k, { type: 'string' }]))
  })
  if (!file || extra || !['inspect', 'build', 'draw'].includes(action) || (action !== 'inspect' && !out)) {
    throw Error('Usage: folio.cjs inspect DRAFT | draw PLAN NEW_DIR | build DRAFT NEW_DIR [--plan JSON] [--previous OLD_DIR] [--style essay|tutorial|story] [--theme press|blueprint|journal|studio|terminal|field|metro] [--accent "#006e63"] [--pdf CHROME]')
  }
  const config = action === 'draw' ? file : values.plan
  const plan = config ? JSON.parse(fs.readFileSync(config, 'utf8')) : {}
  for (const key of ['style', 'theme', 'accent']) if (values[key]) plan[key] = values[key]
  if (action === 'draw') {
    if (values.plan || values.previous || values.pdf) throw Error('draw accepts a plan, output directory and style options')
    if (fs.existsSync(out)) throw Error('Output exists. Choose a new directory.')
    writeFiles(out, draw(plan))
    return console.log(JSON.stringify({ out, figures: plan.figures.length }))
  }
  const doc = parse(file, plan)
  const { lang, style, title, warnings } = doc
  const blocks = doc.blocks.map(({ id, kind, from, to, source }) => ({ id, kind, from: from + 1, to, source }))
  if (action === 'inspect') return console.log(JSON.stringify({ title, lang, style, blocks }, null, 2))
  if (fs.existsSync(out)) throw Error('Output exists. Choose a new directory.')
  const prior = previous(values.previous)
  const files = Object.create(null)
  files[doc.sourceFile] = doc.bytes
  files['overrides.css'] = prior?.overrides || '/* Local article styles */\n'
  plan.theme ??= require('./templates.cjs').selectTheme(doc.title, doc.style)
  const figures = prepare(doc, plan, values.plan ? path.dirname(values.plan) : doc.dir, files, prior)
  pages(doc, plan, files)
  const portablePlan = {
    style, lang, theme: plan.theme, accent: plan.accent, title: plan.title, headings: plan.headings,
    figures: (plan.figures || []).filter(spec => figures.some(f => f.id === spec.id && f.file)).map(spec => {
      const asset = figures.find(f => f.id === spec.id)
      return { ...spec, after: asset.after, file: spec.type === 'image' ? asset.file : undefined }
    })
  }
  files['plan.json'] = JSON.stringify(portablePlan, null, 2) + '\n'
  files['figures.md'] = register(doc, figures)
  const outputs = Object.fromEntries(['index.html', 'reader.html', 'article.md'].map(k => [k, hash(files[k])]))
  files['folio.json'] = JSON.stringify({ lang, style, blocks: blocks.map(({source, ...b}) => b),
    source: { file: doc.sourceFile, sha256: hash(doc.bytes) }, figures, warnings, outputs }, null, 2) + '\n'
  writeFiles(out, files)
  if (values.pdf) files['article.pdf'] = printPDF(values.pdf, out)
  const zip = Object.fromEntries(Object.entries(files).map(([name, data]) => [name, Buffer.from(data)]))
  fs.writeFileSync(path.join(out, 'folio.zip'), zipSync(zip), { flag: 'wx' })
  console.log(JSON.stringify({ out, style, figures: figures.filter(f => f.file).length, warnings }, null, 2))
  if (warnings.length) process.exitCode = 2
}

try { main() } catch (error) {
  console.error('Folio: ' + error.message)
  process.exitCode = 1
}
