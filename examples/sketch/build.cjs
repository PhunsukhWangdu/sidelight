// Refresh only the generated blocks. The standalone page is also its own template.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {render,css} = require('../../skills/answer-map/scripts/render.cjs');
const cases = require('./cases.json');
for (const scenario of Object.values(cases)) {
  for (const content of Object.values(scenario)) {
    for (const state of [content.before, content.after]) {
      state.diagram = render(state.map, {interactive:true});
      delete state.map;
    }
  }
}
const file = path.join(__dirname,'index.html');
const page = fs.readFileSync(file,'utf8');
const safeCases = JSON.stringify(cases).replaceAll('<','\\u003c');
const built = page
  .replace(/(<style id="renderer">)[\s\S]*?(<\/style>)/,(_,open,close)=>open+css+close)
  .replace(/(<script id="cases" type="application\/json">)[\s\S]*?(<\/script>)/,(_,open,close)=>open+safeCases+close);
if (!built.includes(safeCases) || !built.includes(css)) throw Error('Missing build slots');
if (process.argv.includes('--check')) {
  if (page!==built) throw Error('Run node examples/sketch/build.cjs');
} else if (page!==built) fs.writeFileSync(file,built);

// GitHub Pages serves docs/. Keep the downloadable file usable on its own.
const site=path.resolve(__dirname,'../../docs/sketch/index.html');
if (process.argv.includes('--check')) {
  if (!fs.existsSync(site) || fs.readFileSync(site,'utf8')!==built) throw Error('Refresh the Pages copy with build.cjs');
} else {
  fs.mkdirSync(path.dirname(site),{recursive:true});
  fs.writeFileSync(site,built);
}
