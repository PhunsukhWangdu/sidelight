#!/usr/bin/env node
// One numbered chain, one binary fork, or two independent columns. No runtime packages.
'use strict';
const fs = require('node:fs');

const css = `
.am{--ink:#142044;--line:#1645ed;--paper:#fff;--note:#e2ff54;--pale:#edf2ff;--edge:.115em;
 width:100%;color:var(--ink);font:600 1em/1.32 "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif;
 overflow-wrap:anywhere;text-align:left}
.am *,.am *::before,.am *::after{box-sizing:border-box}
.am-stack{display:flex;align-items:center;flex-direction:column;width:100%}
.am-node{display:flex;align-items:center;gap:.56em;max-width:100%;width:fit-content;
 font:inherit;color:inherit;text-align:inherit;background:var(--paper);border:var(--edge) solid var(--ink);
 padding:.53em .8em;border-radius:.48em;position:relative}
.am-num{display:grid;place-items:center;background:var(--ink);color:var(--paper);border-radius:50%;width:1.65em;height:1.65em;
 flex:none;font:bold .92em/1 "Avenir Next","PingFang SC",sans-serif;font-variant-numeric:tabular-nums}
.am-text{min-width:0;white-space:pre-wrap;text-wrap:balance}
.am-decision{border-radius:2em;background:var(--pale);border-color:var(--line)}
.am-decision .am-num{background:var(--line)}
.am-action,.am-selected .am-node{background:var(--note);color:#101b38;border-color:#101b38}
.am-action .am-num,.am-selected .am-num{color:white;background:#101b38}
.am-fault{border-style:double;border-width:.27em;border-radius:0}
.am-unknown{border-style:dashed}
.am-edge{position:relative;display:flex;align-items:center;justify-content:center;
 min-height:1.32em;width:100%;padding:.35em 0 .62em}
.am-edge::before{content:"";position:absolute;top:0;bottom:.28em;left:50%;border-left:var(--edge) solid var(--line);transform:translateX(-50%)}
.am-edge::after{content:"";position:absolute;bottom:.02em;border:.3em solid transparent;
 border-top:.42em solid var(--line);border-bottom:none}
.am-edge.am-dashed::before{border-left-style:dashed}
.am-caption{font-size:.86em;line-height:1.24;padding:.12em .5em;border-radius:.25em;text-align:center;
 color:var(--line);background:var(--pale);z-index:1}
.am-selected .am-caption{background:var(--note);color:#101b38;font-weight:750}
.am-split{display:grid;width:100%;grid-template-columns:repeat(2,minmax(0,1fr));position:relative}
.am-lane{position:relative;display:flex;align-items:center;flex-direction:column;padding-inline:.32em}
.am-lane>.am-node{width:100%;justify-content:center;padding-inline:.56em;gap:.45em}
.am-lane>.am-tail{border-left:var(--edge) solid var(--line);min-height:.68em;flex:1}
.am-fork{padding-top:.66em}
.am-fork::before{content:"";height:.66em;position:absolute;top:0;left:50%;border-left:var(--edge) solid var(--line)}
.am-fork .am-lane::before,.am-join::after{content:"";position:absolute;top:0;left:50%;width:50%;border-top:var(--edge) solid var(--line)}
.am-fork .am-lane+.am-lane::before{left:0}
.am-join::after{top:100%;left:25%}
.am-compare .am-caption{margin-bottom:.5em}
@media(prefers-color-scheme:dark){
 .am{--ink:#f2f5ff;--line:#b2c5ff;--paper:#18223c;--pale:#25345d}
}`;

function escape(value) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Expected non-empty text');
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function render(map, {interactive=false}={}) {
  const {nodes,branches,after,selected,compare=false,lang='en'} = map;
  const zh = lang === 'zh-CN';
  const ids = new Set();
  const kinds = {step:'',decision:'◇ ',unknown:zh?'? 待核实 · ':'? Unverified · ',
    fault:zh?'⚠ 故障 · ':'⚠ Fault · ',action:'→ '};
  function node({id,text,kind='step'}) {
    if (!Number.isInteger(id) || id<1 || id>99 || ids.has(id)) throw Error('Expected a fresh ID from 1 to 99');
    ids.add(id);
    if (typeof kind !== 'string' || !Object.hasOwn(kinds,kind)) throw Error('Unknown node kind');
    const tag=interactive?'button':'div';
    return `<${tag} class="am-node am-${kind}" data-id="${id}"><span class="am-num">${id}</span><span class="am-text">${kinds[kind]}${escape(text)}</span></${tag}>`;
  }
  function edge(label,uncertain=false) {
    const caption = label ? `<span class="am-caption">${label}</span>` : '';
    return `<div class="am-edge${uncertain?' am-dashed':''}">${caption}</div>`;
  }
  function chain(items,leading=false,opensFork=false) {
    if (!Array.isArray(items) || !items.length) throw Error('A path needs a result');
    return items.map((n,i)=>{
      if (n.kind==='decision' && (!opensFork || i!==items.length-1)) throw Error('A decision needs two labeled outcomes');
      if (n.unverified!==undefined && typeof n.unverified!=='boolean') throw Error('Expected a boolean for unverified');
      if (n.unverified && !i && !leading) throw Error('No incoming chain edge to mark');
      const branch = !i && typeof leading==='string' ? leading : '';
      const status = n.unverified ? (zh?'待验证':'Unverified') : '';
      const label = [branch,status].filter(Boolean).join(' · ');
      return ((i || leading) ? edge(label,n.unverified) : '') + node(n);
    }).join('');
  }
  if (typeof compare!=='boolean') throw Error('Expected a boolean for compare');
  if (selected!==undefined && (![0,1].includes(selected)||!branches)) throw Error('Invalid selection');
  if (compare && (nodes||after||!branches)) throw Error('Compare uses two independent columns only');
  if (after && !branches) throw Error('Only a fork can merge');
  let html = compare ? '' : chain(nodes,false,!!branches);
  if (branches) {
    if (!Array.isArray(branches) || branches.length!==2 ||
        escape(branches[0].label).trim()===escape(branches[1].label).trim()) throw Error('Expected two distinct labels');
    if (!compare && nodes.at(-1).kind!=='decision') throw Error('A fork needs a decision');
    html += `<div class="am-split ${compare?'am-compare':'am-fork'}${after?' am-join':''}">`;
    branches.forEach((branch,i)=>{
      const active = selected===i;
      const label = (active?'✓ ':'') + escape(branch.label);
      html += `<div class="am-lane${active?' am-selected':''}">`;
      if (compare) html += `<span class="am-caption">${label}</span>`;
      html += chain(branch.nodes,compare ? false : label);
      html += (after?'<div class="am-tail"></div>':'') + '</div>';
    });
    html += '</div>' + (after ? chain(after,true) : '');
  }
  return `<div class="am" lang="${zh?'zh-CN':'en'}"><div class="am-stack">${html}</div></div>`;
}

function documentFor(map) {
  const zh = map.lang==='zh-CN';
  return `<!doctype html><html lang="${zh?'zh-CN':'en'}"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${zh?'简图':'Sketch'}</title><style>${css}
body{background:#fafaf5;margin:0 auto;max-width:30em;padding:1em;font-size:clamp(15px,4.2vw,20px)}
@media(prefers-color-scheme:dark){body{background:#10162a}}</style>
<main>${render(map)}</main></html>\n`;
}
module.exports = {render,css,documentFor};
if (require.main===module) {
  try {
    process.stdout.write(documentFor(JSON.parse(fs.readFileSync(process.argv[2] || 0,'utf8'))));
  } catch (e) {
    console.error('Sketch:',e instanceof SyntaxError ? 'Invalid JSON' : e.message);
    process.exitCode=1;
  }
}
