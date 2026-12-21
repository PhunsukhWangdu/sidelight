#!/usr/bin/env node
'use strict'

// Keep identifying filenames and the answer key out of the reading packet.
const fs = require('node:fs')
const path = require('node:path')
const {randomInt, createHash} = require('node:crypto')

function prepare(args) {
  if (args.length !== 5) throw Error('Usage: node compare.cjs brief.md questions.md baseline.md candidate.md NEW_DIRECTORY')
  const [brief, questions, baseline, candidate, output] = args
  function read(file) {
    const text = fs.readFileSync(file, 'utf8')
    if (!text.trim()) throw Error('Empty input: ' + file)
    return text
  }
  const task = read(brief)
  const prompts = read(questions)
  const versions = [read(baseline), read(candidate)]
  if (versions[0].trim() === versions[1].trim()) throw Error('Identical drafts')
  const first = randomInt(2)
  const hash = text => createHash('sha256').update(text).digest('hex')
  const key = {
    A: first ? 'candidate' : 'baseline', B: first ? 'baseline' : 'candidate',
    sha256: {brief: hash(task), questions: hash(prompts), baseline: hash(versions[0]), candidate: hash(versions[1])}
  }
  fs.mkdirSync(output, {mode: 0o700})
  const packet = path.join(output, 'reader')
  fs.mkdirSync(packet, {mode: 0o700})
  function write(dir, name, data) {
    fs.writeFileSync(path.join(dir, name), data, {mode: 0o600, flag: 'wx'})
  }
  write(packet, 'A.md', versions[first])
  write(packet, 'B.md', versions[1 - first])
  write(packet, 'review.md', [
    '# 对照试读', task, '先读一篇并独立作答，记录第一处需要回读的原句。再读另一篇，注明阅读顺序。', prompts,
    '每题分别记下 A、B 的答案和原文依据。标出哪篇更清楚、相当或证据不足。保留误解、遗漏和读起来退步的地方。',
    '记录反馈来源（自评、模型模拟或真人）、阅读顺序和最希望保留的一句话。'
  ].join('\n\n') + '\n')
  write(output, 'key.json', JSON.stringify(key, null, 2) + '\n')
}

try { prepare(process.argv.slice(2)) }
catch (error) { console.error(error.message); process.exitCode = 1 }
