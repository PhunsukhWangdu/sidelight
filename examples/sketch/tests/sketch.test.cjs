'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const cases=require('../cases.json');
const install=require('../install.cjs');
const script=path.resolve(__dirname,'../../../skills/answer-map/scripts/render.cjs');
const {render,documentFor}=require(script);
const run=(bin,args,opts={})=>spawnSync(bin,args,{encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024,...opts});
const n=(id,text='step')=>({id,text});
const nodes=m=>[...m.nodes,...m.branches.flatMap(b=>b.nodes),...(m.after||[])];
function workspace(t){
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'sketch-test-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  return root;
}

for (const lang of ['en','zh-CN']) {
  test(lang+' · Radar keeps both samples separate and changes only action 5',()=>{
    const {before,after,original,evidence}=cases.radar[lang];
    const a=before.map,b=after.map;
    assert.deepEqual(a.nodes,b.nodes);
    assert.deepEqual(a.branches,b.branches);
    assert.equal(after.conclusion,before.conclusion);
    assert.deepEqual(nodes(a).map(x=>x.id),[1,2,3,4,5]);
    assert.deepEqual(nodes(b).map(x=>x.id),[1,2,3,4,5]);
    assert.equal(a.nodes.at(-1).kind,'decision');
    assert.match(b.after[0].text,/暂停技能提醒|Pause skill reminders/);
    assert.notEqual(a.after[0].text,b.after[0].text);
    assert.match(original,/120.*2,734.*19.*113.*207.*o200k_base/);
    assert.match(evidence[0],/120.*19.*2,734/);
    assert.doesNotMatch(evidence[0],/113|207/);
    assert.match(evidence[2],/113.*207/);
    assert.doesNotMatch(evidence[2],/120|2,734/);
    for (const m of [a,b]) {
      assert.doesNotMatch(render(m),/2,734|207/);
      for (const branch of m.branches) {
        assert.ok(branch.label && branch.nodes.length===1);
        assert.equal(m.after[0].id,5);
      }
    }
  });
  test(lang+' · equality at 2/200 changes only step 3 and the chosen outcome',()=>{
    const {before,after}=cases.rollout[lang];
    const a=nodes(before.map),b=nodes(after.map);
    assert.deepEqual(a.map(n=>n.id),[1,2,3,4,5]);
    assert.deepEqual(a.map(n=>n.id),b.map(n=>n.id));
    assert.deepEqual(b.filter((n,i)=>n.text!==a[i].text).map(n=>n.id),[3]);
    assert.notEqual(before.conclusion,after.conclusion);
    for(const [state,op] of [[before,'>'],[after,'≥']]){
      const m=state.map;
      assert.deepEqual(m.branches.map(b=>b.label),lang==='en'?['Yes','No']:['是','否']);
      const [inputs,rate,gate]=m.nodes;
      assert.deepEqual(inputs.text.match(/\d+/g).map(Number).sort((x,y)=>x-y),[2,200]);
      assert.ok(rate.text.includes(2/200*100+'%'));
      assert.ok(gate.text.includes(op+' 1%'));
      const stop=op==='>'?2/200>0.01:2/200>=0.01;
      const outcome=m.branches[m.selected].nodes[0];
      assert.equal(outcome.id,stop?4:5);
      assert.ok(state.conclusion.startsWith(outcome.text) || state.conclusion.startsWith('可以'+outcome.text));
      assert.equal((render(m).match(/class="am-lane am-selected"/g)||[]).length,1);
    }
  });
}

test('comparison has two independent, labeled choices with no causal line',()=>{
  const html=render({compare:true,branches:[{label:'A',nodes:[n(2,'40 元/月')]},{label:'B',nodes:[{...n(4,'25 元/月'),kind:'unknown'}]}]});
  assert.match(html,/am-compare/);
  assert.doesNotMatch(html,/class="am-edge/);
  assert.ok(html.includes('? Unverified')&&html.includes('40 元/月')&&html.includes('25 元/月'));
});
test('a proposed cause marks the incoming link separately from the unknown fact',()=>{
  const html=render({lang:'zh-CN',nodes:[n(1,'一次重试'),{...n(3,'二次扣款'),kind:'unknown',unverified:true}]});
  assert.match(html,/am-dashed.*待验证.*待核实/);
  assert.equal((html.match(/class="am-edge/g)||[]).length,1);
});
test('invalid forks, orphan paths, duplicate IDs and untrusted markup cannot silently render',()=>{
  const m=cases.radar.en.before.map;
  for(const branches of [[{label:'left',nodes:[n(8)]}], [m.branches[0],{label:'No',nodes:[]}],
    [{label:'',nodes:[n(3)]},m.branches[1]], [m.branches[0],{...m.branches[1],label:'Yes'}]]) {
    assert.throws(()=>render({...m,branches}));
  }
  for(const bad of [{nodes:m.nodes},{nodes:[n(1),{...n(2),unverified:'false'}]},{...m,nodes:[n(1)]},{...m,selected:2},{nodes:[n(1),n(1)]},
      {nodes:[{...n(1),kind:'<svg>'}]},{nodes:[n(0)]},{nodes:[n(1)],after:[n(9)]}])assert.throws(()=>render(bad));
  const raw=`</div><script>throw 1</script><img src=x onerror="x">&' ${'长文本'.repeat(40)}`;
  const html=documentFor({...m,branches:[{label:raw,nodes:[n(3,raw)]},m.branches[1]]});
  assert.doesNotMatch(html,/<script|<img/);
  assert.ok(html.includes('&lt;script&gt;')&&html.includes('&amp;&#39;')&&html.includes('default-src \'none\''));
});
test('CLI reads file or stdin, handles malformed JSON without echoing the material',t=>{
  const input=JSON.stringify(cases.radar.en.after.map);
  const file=path.join(workspace(t),'a space.json');
  fs.writeFileSync(file,input);
  for(const result of [run(process.execPath,[script],{input}),run(process.execPath,[script,file])]){
    assert.equal(result.status,0,result.stderr);
    assert.equal(result.stdout,documentFor(JSON.parse(input)));
  }
  const invalid=run(process.execPath,[script],{input:'PRIVATE_TEST'});
  assert.notEqual(invalid.status,0);
  assert.doesNotMatch(invalid.stderr,/PRIVATE_TEST/);
});
test('offline demo matches renderer and both bilingual cases',()=>{
  const r=run(process.execPath,[path.resolve(__dirname,'../build.cjs'),'--check']);
  assert.equal(r.status,0,r.stderr);
});
test('project installer leaves rules, existing copies, and symlinked parents alone',t=>{
  const root=workspace(t);
  const rules=path.join(root,'AGENTS.md');
  fs.writeFileSync(rules,'Keep this rule');
  const dest=install(root);
  assert.deepEqual(fs.readdirSync(dest).sort(),['SKILL.md','agents','references','scripts']);
  assert.equal(fs.readFileSync(rules,'utf8'),'Keep this rule');
  fs.writeFileSync(path.join(dest,'SKILL.md'),'personal copy');
  assert.throws(()=>install(root),/Kept existing/);
  assert.equal(fs.readFileSync(path.join(dest,'SKILL.md'),'utf8'),'personal copy');
  const other=workspace(t);
  fs.symlinkSync(root,path.join(other,'.agents'),'dir');
  assert.throws(()=>install(other),/Kept existing/);
  assert.throws(()=>install(os.homedir()),/Use a project/);
});
test('fresh Codex input discovers the project skill without loading its body',
 {skip:!process.env.SKETCH_TEST_CODEX},t=>{
  const home=workspace(t);
  const cwd=path.join(home,'project');
  const codex=path.join(home,'.codex');
  for(const d of [cwd,codex])fs.mkdirSync(d);
  const env={HOME:home,PATH:process.env.PATH,CODEX_HOME:codex};
  const input=()=>{
    const r=run('codex',['debug','prompt-input','Sample task'],{cwd,env});
    assert.equal(r.status,0,r.stderr);
    return JSON.stringify(JSON.parse(r.stdout));
  };
  assert.ok(!input().includes('answer-map/SKILL.md'));
  install(cwd);
  const text=input();
  assert.equal(text.split('answer-map/SKILL.md').length-1,1);
  assert.ok(!text.includes('Use once, including follow-up edits.'));
});

test('the project installer checks the full skill before writing and omits private extras',t=>{
  const root=workspace(t);
  const source=path.join(root,'copy','skills','answer-map');
  const installer=path.join(root,'copy','examples','sketch','install.cjs');
  fs.mkdirSync(path.dirname(installer),{recursive:true});
  fs.copyFileSync(require.resolve('../install.cjs'),installer);
  fs.cpSync(path.resolve(__dirname,'../../../skills/answer-map'),source,{recursive:true});
  const program=require(installer);
  const project=workspace(t);
  fs.writeFileSync(path.join(source,'personal.md'),'do not copy');
  const helper=path.join(source,'scripts','render.cjs');
  fs.unlinkSync(helper);
  assert.throws(()=>program(project),/Missing/);
  assert.ok(!fs.existsSync(path.join(project,'.agents')));
  fs.copyFileSync(script,helper);
  const result=program(project);
  assert.ok(!fs.existsSync(path.join(result,'personal.md')));
  assert.equal(fs.readFileSync(path.join(result,'scripts','render.cjs'),'utf8'),fs.readFileSync(script,'utf8'));
});

test('an uncertain first outcome keeps the branch name and marks its incoming arrow',()=>{
  const map={
    nodes:[{...n(1,'Has the package left?'),kind:'decision'}],
    branches:[
      {label:'Yes',nodes:[{...n(2,'Delivery today'),unverified:true}]},
      {label:'No',nodes:[n(3,'Still at the desk')]}
    ]
  };
  const rendered=render(map);
  assert.match(rendered,/am-edge am-dashed.*Yes · Unverified/);
  assert.match(rendered,/class="am-edge"><span class="am-caption">No</);
  assert.equal((rendered.match(/class="am-edge/g)||[]).length,2);
  assert.throws(()=>render({compare:true,branches:map.branches}),/No incoming/);
});
