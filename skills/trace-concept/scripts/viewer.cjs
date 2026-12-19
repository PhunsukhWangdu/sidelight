const sceneKit = require('./scene.cjs')

function viewer(d, kit) {
  const get = (id) => document.getElementById(id)
  const small = matchMedia('(max-width:750px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const cn = d.lang === 'zh-CN'
  const last = d.steps.length - 1
  const stage = get('stage'),
    slider = get('slider'),
    play = get('play')
  const baseline = d.steps
  let pos = 0,
    playing = false,
    timer,
    animation,
    holdAtEnd = false
  function paint(t = 1) {
    stage.innerHTML = kit.frame(d, pos, t, small.matches)
  }
  function controls() {
    play.textContent = playing
      ? cn
        ? '暂停'
        : 'Pause'
      : holdAtEnd
        ? cn
          ? '重播'
          : 'Replay'
        : cn
          ? '播放'
          : 'Play'
    get('back').disabled = pos === 0
    get('next').disabled = pos === last
    get('next').textContent = d.steps[pos].pause ? (cn ? '揭晓' : 'Reveal') : cn ? '下一步' : 'Next'
    slider.value = pos + 1
    slider.setAttribute('aria-valuetext', pos + 1 + ' / ' + (last + 1) + ' · ' + d.steps[pos].label)
    get('read').textContent = kit.describe(d, pos)
  }
  function halt() {
    playing = false
    clearTimeout(timer)
    cancelAnimationFrame(animation)
  }
  function go(index, auto = false, move = false) {
    halt()
    const previous = pos
    pos = Math.max(0, Math.min(last, index))
    holdAtEnd = pos === last
    playing = auto && !holdAtEnd && !d.steps[pos].pause
    if (move && !reduced.matches && pos === previous + 1) {
      const start = performance.now()
      const run = (now) => {
        const progress = Math.min(1, Math.max(0, (now - start) / 700))
        paint(progress)
        if (progress < 1) animation = requestAnimationFrame(run)
      }
      run(start)
    } else paint()
    controls()
    if (playing) timer = setTimeout(() => go(pos + 1, true, true), d.steps[pos].seconds * 1000)
  }
  play.onclick = () => {
    if (playing) {
      halt()
      paint()
      controls()
      return
    }
    if (holdAtEnd) return go(0, true)
    if (d.steps[pos].pause) return go(pos + 1, true, true)
    go(pos, true)
  }
  get('back').onclick = () => go(pos - 1)
  get('next').onclick = () => go(pos + 1, false, true)
  get('first').onclick = () => go(0)
  slider.oninput = () => go(Number(slider.value) - 1)
  document.addEventListener('keydown', (event) => {
    if (event.target === slider || event.altKey || event.metaKey || event.ctrlKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const dir = event.key === 'ArrowRight' ? 1 : -1
      go(pos + dir, false, dir === 1)
    }
  })
  if (d.comparison) {
    const switches = [get('primary'), get('alternate')]
    switches.forEach((button, which) => {
      button.onclick = () => {
        d.steps = which === 0 ? baseline : d.comparison.steps
        switches.forEach((el, j) => el.setAttribute('aria-pressed', String(which === j)))
        go(pos)
      }
    })
  }
  small.addEventListener('change', () => paint())
  go(0)
}

module.exports = function html(d) {
  const { esc, describe, frame } = sceneKit()
  const value = JSON.stringify(d)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
  const cn = d.lang === 'zh-CN'
  const transcript = (lesson) =>
    '<ol>' + lesson.steps.map((s, i) => '<li>' + esc(describe(lesson, i)) + '</li>').join('') + '</ol>'
  const steps = d.comparison
    ? '<h3>' +
      esc(d.comparison.labels[0]) +
      '</h3>' +
      transcript(d) +
      '<h3>' +
      esc(d.comparison.labels[1]) +
      '</h3>' +
      transcript({ ...d, steps: d.comparison.steps })
    : transcript(d)
  const sources = d.sources.map((src) => '<li>' + esc(src) + '</li>').join('')
  return `<!doctype html>
<html lang="${d.lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${esc(d.title)} · Trace</title>
<style>
*{box-sizing:border-box}
body{color:#f6f8ed;background:#061111;margin:0;font:16px/1.55 system-ui,sans-serif;color-scheme:dark}
main{width:min(100%,1120px,141vh);margin:2vh auto 20px}
section{background:#0a1a1b;border-radius:20px;overflow:hidden;border:1px solid #294542}
svg{width:100%;height:auto;display:block}
nav[hidden]{display:none}
nav{display:flex;align-items:center;gap:10px;padding:0 4.5% 16px}
button{background:#173735;color:#f6f8ed;padding:10px 16px;font:inherit;font-weight:600;min-height:44px;border:1px solid #42605e;border-radius:12px;cursor:pointer}
.switch{display:flex;gap:8px;justify-content:center;margin:12px 4.5%;flex-wrap:wrap}
.switch button{overflow-wrap:anywhere}
button[aria-pressed="true"]{border-color:#a6f9d0;color:#a6f9d0}
button[aria-pressed="true"]::before{content:"✓  "}
button:hover{background:#2a5451}
button:disabled{opacity:.45;cursor:default}
#play{background:#a6f9d0;color:#091e1c;min-width:100px}
input{min-width:0;flex:1;accent-color:#a6f9d0;cursor:pointer}
button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #ff9bb9;outline-offset:2px}
details,p{margin:16px 4.5%;color:#bbcec6;overflow-wrap:anywhere}
summary{cursor:pointer;color:#f6f8ed}
li{padding-block:4px}
#read{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
@media(max-width:750px){main{margin:0 auto;width:min(100%,490px)}nav{flex-wrap:wrap;gap:6px}input{flex-basis:100%;order:-1;height:30px}button,#play{font-size:14px;min-width:0;flex:1;padding:6px 2px}}
</style>
<main>
<section>
<div id="stage" aria-hidden="true">${frame(d, 0)}</div>
<div id="read" role="status" aria-live="polite"></div>
${
  d.comparison
    ? `<div class="switch" role="group" aria-label="${cn ? '更换条件' : 'Change condition'}">
<button id="primary" aria-pressed="true">${esc(d.comparison.labels[0])}</button>
<button id="alternate" aria-pressed="false">${esc(d.comparison.labels[1])}</button>
</div>`
    : ''
}
<nav ${d.steps.length === 1 ? 'hidden' : ''}>
<button id="first">${cn ? '回到开头' : 'Reset'}</button>
<button id="back">${cn ? '上一步' : 'Back'}</button>
<button id="play">${cn ? '播放' : 'Play'}</button>
<button id="next">${cn ? '下一步' : 'Next'}</button>
<input id="slider" type="range" min="1" max="${d.steps.length}" step="1" value="1" aria-label="${cn ? '选择步骤' : 'Choose a step'}">
</nav>
</section>
<p>${esc(d.note)}</p>
<details><summary>${cn ? '文字讲解' : 'Text version'}</summary>${steps}</details>
<details><summary>${cn ? '依据与假设' : 'Sources and assumptions'}</summary><ul>${sources}</ul></details>
</main>
<script>
${'(' + viewer.toString() + ')(' + value + ', (' + sceneKit.toString() + ')())'}
</script>
</html>
`
}
