const { frame } = require('./scene.cjs')()

function expect(pass, problem) {
  if (!pass) throw Error(problem)
}
function shape(v, keys, at) {
  expect(v && typeof v === 'object' && !Array.isArray(v), at + ' must be an object')
  const allowed = keys.split(' ')
  for (const key of Object.keys(v)) expect(allowed.includes(key), 'Unknown ' + at + ' field ' + key)
}
function text(v, at, max = 160) {
  expect(
    typeof v === 'string' &&
      v.trim() &&
      v.length <= max &&
      !/[\x00-\x1f\x7f\u2028\u2029\ufffe\uffff]|\p{Surrogate}/u.test(v),
    at + ' needs 1–' + max + ' printable characters on one line'
  )
}
function labels(v, at, min, max, unique = true) {
  expect(
    Array.isArray(v) && v.length >= min && v.length <= max,
    at + ' needs ' + min + '–' + max + ' entries'
  )
  v.forEach((label, j) => text(label, at + '[' + j + ']', 60))
  if (unique) expect(new Set(v.map((label) => label.trim())).size === v.length, at + ' must be distinct')
}
module.exports = function validate(d) {
  shape(d, 'lang title note sources view stations objects steps poster comparison', 'lesson')
  expect(['en', 'zh-CN'].includes(d.lang), 'lang must be en or zh-CN')
  text(d.title, 'title')
  text(d.note, 'note', 450)
  expect(
    Array.isArray(d.sources) && d.sources.length >= 1 && d.sources.length <= 30,
    'Include 1–30 sources or model assumptions in sources'
  )
  d.sources.forEach((src) => text(src, 'source', 900))
  expect(d.view === 'route' || d.view === 'vectors', 'view must be route or vectors')
  if (d.view === 'route') labels(d.stations, 'stations', 2, 4)
  else expect(d.stations === undefined, 'vectors cannot use stations')
  labels(d.objects, 'objects', 1, 3)
  expect(Array.isArray(d.steps) && d.steps.length >= 1 && d.steps.length <= 45, 'Include 1–45 steps')
  const ids = new Set()
  d.steps.forEach((s, i) => {
    const at = 'step ' + (i + 1)
    shape(s, 'id label caption seconds positions state pause', at)
    expect(
      typeof s.id === 'string' && /^[a-zA-Z0-9_-]{1,50}$/.test(s.id) && !ids.has(s.id),
      at + ' needs a distinct id using letters, digits, - or _'
    )
    ids.add(s.id)
    text(s.label, at + ' label')
    text(s.caption, at + ' caption')
    expect(
      Number.isInteger(s.seconds) && s.seconds >= 1 && s.seconds <= 30,
      at + ' seconds must be a whole number from 1 to 30'
    )
    expect(s.pause === undefined || typeof s.pause === 'boolean', at + ' pause must be boolean')
    expect(!s.pause || i < d.steps.length - 1, 'A pause needs a following step')
    expect(
      Array.isArray(s.positions) && s.positions.length === d.objects.length,
      at + ' needs one position per object'
    )
    for (const p of s.positions) {
      if (d.view === 'route')
        expect(
          Number.isInteger(p) && p >= 0 && p < d.stations.length,
          at + ' positions must be zero-based station indices'
        )
      else
        expect(
          Array.isArray(p) &&
            p.length === 4 &&
            p.every((n) => Number.isFinite(n) && n >= -4 && n <= 4 && Math.round(n * 10) / 10 === n),
          at + ' vectors need [x0,y0,x1,y1], each from -4 to 4 with at most one decimal'
        )
    }
    if (s.state !== undefined) {
      expect(d.view === 'route', at + ' vectors cannot use state')
      labels(s.state, at + ' state', d.stations.length, d.stations.length, false)
    }
    // Fit every frame before exporting any format, including the narrow mobile layout.
    frame(d, i, 1, false)
    frame(d, i, 1, true)
  })
  expect(ids.has(d.poster), 'poster must match a step id')
  if (d.comparison !== undefined) {
    shape(d.comparison, 'labels steps', 'comparison')
    labels(d.comparison.labels, 'comparison labels', 2, 2)
    d.comparison.labels.forEach((v) => text(v, 'comparison label', 32))
    const { comparison, ...primary } = d
    validate({ ...primary, steps: comparison.steps })
    expect(
      comparison.steps.length === d.steps.length &&
        comparison.steps.every((s, i) => s.id === d.steps[i].id),
      'Align comparison steps with the same ids in the same order'
    )
  }
  return d
}
