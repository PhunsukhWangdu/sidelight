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
  fs.cpSync(source,dest,{recursive:true,force:false,errorOnExist:true});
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
