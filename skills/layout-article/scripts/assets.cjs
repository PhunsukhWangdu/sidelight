'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { hash, locate, verifyBars } = require('./source.cjs')
const templates = require('./templates.cjs')
const { render } = require('./figures.cjs')

function relative(file) {
  if (!file || /[\\:?#\x00-\x1f]/.test(file) || path.isAbsolute(file) || file.split('/').includes('..'))
    throw Error('Expected a local relative asset')
  return path.posix.normalize(file)
}
function load(base, name) {
  const root = fs.realpathSync(base)
  const file = fs.realpathSync(path.join(root, relative(name)))
  if (!file.startsWith(root + path.sep) || !fs.statSync(file).isFile()) throw Error('Asset outside draft folder')
  return fs.readFileSync(file)
}
function image(bytes, name) {
  const ext = path.extname(name).toLowerCase()
  const head = bytes.subarray(0, 12).toString('hex')
  if (ext === '.svg') {
    const data = bytes.toString('utf8')
    if (!/^\s*(?:<\?xml[^>]*>\s*)?<svg[\s>]/i.test(data) ||
        /<!DOCTYPE|<\s*(?:script|foreignObject|iframe|object|embed|animate|set)\b|\son\w+\s*=|@import|(?:href\s*=\s*["']|url\(\s*["']?)(?!#)/i.test(data))
      throw Error('Expected a self-contained static SVG')
  } else if (!({ '.png': /^89504e470d0a1a0a/, '.jpg': /^ffd8ff/, '.jpeg': /^ffd8ff/, '.gif': /^47494638/, '.webp': /^52494646........57454250/ }[ext]?.test(head))) {
    throw Error('Unsupported or invalid image')
  }
  return bytes
}

function existing(doc, files) {
  const records = []
  for (const b of [...doc.blocks, { id: 'footnotes', group: doc.tail }]) {
    for (const t of b.group) for (const child of t.children || []) {
      if (child.type !== 'image') continue
      const src = child.attrGet('src')
      const alt = child.content
      const id = b.id + '-' + (records.filter(r => r.after === b.id).length + 1)
      const item = { id, after: b.id, purpose: alt || 'Decorative', source: 'Manuscript', type: 'original' }
      try {
        const file = relative(decodeURIComponent(src))
        if (/^figures\//i.test(file)) throw Error('Reserved asset directory')
        files[file] = image(load(doc.dir, file), file)
        child.attrSet('src', file.split('/').map(encodeURIComponent).join('/'))
        item.file = file
        item.status = 'Original copied'
      } catch {
        // Never fetch a manuscript URL. Leave the reference intact in the source.
        child.type = 'text'
        child.content = alt || (doc.lang === 'en' ? '[Image unavailable]' : '〔原图缺失〕')
        child.tag = ''
        item.status = 'Missing local original'
        doc.warnings.push(id + ': ' + item.status)
      }
      records.push(item)
    }
  }
  return records
}

function previous(dir) {
  if (!dir) return
  const state = JSON.parse(load(dir, 'folio.json'))
  for (const [file, digest] of Object.entries(state.outputs)) {
    if (hash(load(dir, file)) !== digest) throw Error('Preserve manual changes to ' + file + ' before reflow. See build.md.')
  }
  return { ...state, dir, overrides: load(dir, 'overrides.css') }
}

function fingerprint(input) {
  return hash(JSON.stringify(input, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
  }))
}

function pngBytes(bytes) {
  return new (require('@resvg/resvg-js').Resvg)(bytes, { fitTo: { mode: 'width', value: 1260 } }).render().asPng()
}

function claimId(ids, id) {
  if (typeof id !== 'string' || !/^[a-z][\w-]{0,45}$/.test(id) || ids.has(id)) throw Error('Invalid or duplicate figure ID')
  ids.add(id)
}

// A local override is useful for a terminal capture inside a light article.
function templateOptions(plan, spec, style) {
  return templates.options({ theme: spec.theme ?? plan.theme, accent: spec.accent ?? plan.accent }, style)
}

// Standalone templates have no source document against which to verify charts.
function draw(plan) {
  if (!Array.isArray(plan.figures) || !plan.figures.length) throw Error('Supply figures to draw')
  const lang = plan.lang ?? 'en'
  if (!['en', 'zh-CN'].includes(lang)) throw Error('Unknown language')
  templates.options(plan, plan.style ?? 'essay')
  const files = Object.create(null)
  const ids = new Set()
  plan.figures.forEach((spec, i) => {
    const id = spec.id ?? 'fig-' + (i + 1)
    claimId(ids, id)
    if (!templates.types.includes(spec.type)) throw Error('Use build with a manuscript for ' + spec.type)
    try {
      const opts = { lang, ...templateOptions(plan, spec, plan.style ?? 'essay') }
      const svg = image(Buffer.from(render(spec, opts)), id + '.svg')
      files[id + '.svg'] = svg
      files[id + '.png'] = pngBytes(svg)
    } catch (err) {
      throw Error(id + ': ' + err.message)
    }
  })
  return files
}

function prepare(doc, plan, root, files, prior) {
  const records = existing(doc, files)
  const ids = new Set()
  const opts = { lang: doc.lang, accent: plan.accent || '#006e63' }
  if (!/^#[\da-f]{6}$/i.test(opts.accent)) throw Error('Expected a six-digit hex accent')
  for (const spec of plan.figures || []) {
    const { id, type, after, alt, caption } = spec
    const template = templates.types.includes(type)
    const purpose = spec.purpose ?? (template ? spec.title : undefined)
    claimId(ids, id)
    if (![caption, purpose, alt].every(v => typeof v === 'string' && v.trim() && !/[\r\n]/.test(v))) throw Error('Supply purpose, alt and caption for ' + id)
    const block = locate(doc.blocks, after)
    const base = 'figures/' + id
    const item = { id, type, after: block.id, purpose, alt, caption, source: spec.source || block.id }
    const last = prior?.figures.find(r => r.id === id && r.file)
    const { after: anchor, purpose: question, file: filename, ...drawing } = spec
    try {
      if (type === 'bars') verifyBars(doc, spec)
      const provided = type === 'image'
      if (provided && !spec.source?.trim()) throw Error('Missing credit for illustration')
      const ext = provided ? path.extname(spec.file).toLowerCase() : '.svg'
      const file = base + ext
      const png = base + '.png'
      const input = provided ? image(load(root, spec.file), spec.file) : null
      const settings = template ? { lang: doc.lang, ...templateOptions(plan, spec, doc.style) } : opts
      const key = fingerprint([drawing, provided ? [ext, hash(input)] : settings])
      const reuse = key === last?.key
      if (!reuse && last && hash(load(prior.dir, last.file)) !== last.digest) {
        throw Error('Reconcile manual edits to ' + last.id + ' before redrawing')
      }
      const bytes = reuse ? image(load(prior.dir, file), file) :
        input || image(Buffer.from(render(spec, settings)), file)
      const digest = hash(bytes)
      let display = file
      if (ext === '.svg') {
        try {
          const cached = reuse && digest === last.digest && last.display === png
          files[png] = cached ? image(load(prior.dir, png), png) : pngBytes(bytes)
          display = png
        } catch {
          doc.warnings.push(id + ': PNG unavailable. Check SVG and convert before pasting.')
        }
      }
      files[file] = bytes
      Object.assign(item, { key, digest, file, display, status: reuse ? 'Reused' : 'Built' })
      block.figures ||= []
      block.figures.push(item)
    } catch (err) {
      if (err.message.startsWith('Reconcile manual edits')) throw err
      item.status = 'Omitted'
      const why = err.code || err.message
      doc.warnings.push(id + ': ' + (String(why).includes(path.sep) ? 'Check the local source and rendering dependencies' : why))
    }
    records.push(item)
  }
  const order = new Map(doc.blocks.map((b, i) => [b.id, i]))
  records.sort((a, b) => (order.get(a.after) ?? Infinity) - (order.get(b.after) ?? Infinity))
  return records
}

module.exports = { draw, prepare, previous }
