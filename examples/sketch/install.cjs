#!/usr/bin/env node
// Install the sibling skill in a single existing project. No network or user-level changes.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

function install(project) {
  const root = fs.realpathSync(project);
  const source = path.resolve(__dirname, '../../skills/answer-map');
  if (!fs.statSync(root).isDirectory()) throw Error('Choose a project directory');
  const home = fs.realpathSync(require('node:os').homedir());
  if (root===home || root===path.parse(root).root) throw Error('Use a project, not the home or filesystem root');
  const globals=[path.join(home,'.codex'),path.join(home,'.agents'),process.env.CODEX_HOME];
  for (const dir of globals) {
    if (!dir || !fs.existsSync(dir)) continue;
    const base=fs.realpathSync(dir);
    if (root===base || root.startsWith(base+path.sep)) throw Error('Use a project outside global configuration folders');
  }

  // A partial checkout must not create a broken destination, and a working
  // copy may include personal notes that do not belong in a shared project.
  const dirs=['agents','references','scripts'];
  for (const dir of [source,...dirs.map(name=>path.join(source,name))]) {
    if (!fs.lstatSync(dir,{throwIfNoEntry:false})?.isDirectory()) throw Error('Missing or linked source directory: '+dir);
  }
  const files=['agents/openai.yaml','references/render.md','scripts/render.cjs','SKILL.md'];
  const payload=files.map(name=>{
    const file=path.join(source,name);
    if (!fs.lstatSync(file,{throwIfNoEntry:false})?.isFile()) throw Error('Missing or linked source file: '+file);
    return [name,fs.readFileSync(file)];
  });
  let dest = root;
  for (const part of ['.agents','skills','answer-map']) {
    dest = path.join(dest,part);
    try {
      fs.mkdirSync(dest);
    } catch (e) {
      if (e.code!=='EEXIST') throw e;
      if (part==='answer-map' || !fs.lstatSync(dest).isDirectory()) throw Error('Kept existing path: '+dest);
    }
  }
  for (const dir of dirs) fs.mkdirSync(path.join(dest,dir));
  for (const [name,bytes] of payload) fs.writeFileSync(path.join(dest,name),bytes,{flag:'wx'});
  return dest;
}

if (require.main===module) {
  try {
    if (process.argv.length!==3) throw Error('Usage: node examples/sketch/install.cjs <project-directory>');
    console.log('Installed Sketch in',install(process.argv[2]));
    console.log('Start a new chat in that project and use $answer-map.');
  } catch (e) {
    console.error(e.message);
    process.exitCode=1;
  }
}
module.exports=install;
