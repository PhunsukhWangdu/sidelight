// Rebuild the bilingual site from the two public Markdown examples.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const site = path.join(root, 'docs/folio');
const repo = 'https://github.com/PhunsukhWangdu/sidelight';
const command = 'node bin/skill.cjs install layout-article';
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const logo = '<img src="mark.svg" alt="" width="33" height="33">Folio<i>.</i>';

function build(zh, read) {
  const t = (en, cn) => zh ? cn : en;
  const lang = t('en', 'zh-CN');
  const home = t('index.html', 'zh-CN.html');
  const reader = t('read.html', 'read.zh-CN.html');
  const other = t('zh-CN', 'en');
  const alt = read ? t('read.zh-CN.html', 'read.html') : t('zh-CN.html', 'index.html');
  const language = `<a lang="${other}" hreflang="${other}" href="${alt}">${t('简体中文', 'English')}</a>`;
  const zip = 'samples/mail' + t('.en', '') + '.zip';
  const video = 'media/folio' + t('', '.zh-CN') + '.mp4';
  const cover = 'media/cover' + t('', '.zh-CN') + '.png';
  const source = fs.readFileSync(path.join(root, 'examples/folio/mail' + t('.en', '') + '.md'), 'utf8');
  const blocks = source.trim().split(/\n\n/);
  const steps = [t('Start', '初始'), t('1st click', '第一次'), t('2nd click', '第二次')];
  const sample = t('Synthetic example', '合成案例');
  const prompt = t(
    '$layout-article Lay out the article below for mobile. Keep my wording and order. Where a reader might get stuck, make a visual and put it right there. Give me the finished article and editable files.',
    '$layout-article 帮我排好这篇文章。保留原文和顺序。读到哪里需要一张图才好懂，你自己判断、把图做出来，放到对应位置。给我一版能在手机上直接看的成稿和可编辑文件。'
  );

  function mail(label, step, unread) {
    const envelope = unread
      ? '<rect x="3" y="6" width="28" height="19" rx="2" fill="currentColor"/><path stroke="white" d="m4 7 13 10L30 7"/><circle cx="30" cy="6" r="4.6" fill="currentColor" stroke="white"/>'
      : '<path d="M4 12 17 2l13 10v13H4Z" fill="currentColor" fill-opacity=".15"/><path d="M8 14V7h18v7" fill="white"/><path d="m4 12 9 6m17-6-9 6M4 25l13-10 13 10M13 11h8"/>';
    return `<span class="state" data-step="${step}" role="img" aria-label="${steps[step]} · ${label}"><svg viewBox="0 0 36 28" width="36" height="28" aria-hidden="true">${envelope}</svg>${label}</span>`;
  }

  function track(action, label) {
    const unread = t('Unread', '未读');
    const seen = t('Read', '已读');
    const end = action === 'toggle';
    return `<div class="track ${action}" data-count="0" role="group" aria-label="${label}">
      <button type="button" data-action="${action}">${label}</button>
      ${mail(unread, 0, true)}
      ${mail(seen, 1, false)}
      ${mail(end ? unread : seen, 2, end)}
      <strong class="total" role="img" aria-label="${t('0 notifications', '0 条通知')}">0</strong>
    </div>`;
  }

  const figure = `<figure id="paths" aria-labelledby="caption">
    <div class="directions">
      <span>${t('Fig. 1', '图 1')}</span>
      <b>${t('Click each button twice', '两个按钮各点两次')}</b>
      <button type="button" id="reset"><span aria-hidden="true">↺</span> ${t('Reset', '重置')}</button>
    </div>
    <div class="tracks">
      ${track('set', t('Mark as read', '设为已读'))}
      <div class="axis" aria-hidden="true">
        ${steps.map(step => `<span>${step}</span>`).join('\n        ')}
        <span class="total">${t('Alerts', '通知数')}</span>
      </div>
      ${track('toggle', t('Toggle read', '切换已读'))}
    </div>
    <span class="sr-only" role="status"></span>
    <figcaption id="caption">${t('Read down each column. The counters assume one notification per click.', '从上往下看两列。下方计数假设每点一次就发一条通知。')}</figcaption>
  </figure>`;

  const article = blocks.map((block, i) => {
    const tag = block.startsWith('# ') ? 'h1' : block.startsWith('## ') ? 'h2' : 'p';
    const paragraph = `<${tag}>${escape(block.replace(/^#+ /, ''))}</${tag}>`;
    return i === 3 ? paragraph + '\n  ' + figure : paragraph;
  }).join('\n  ');

  const title = read ? blocks[0].slice(2) : t('Put the picture where the question starts.', '读到哪儿容易卡住，图就画在哪儿。');
  const intro = t(
    'Folio lays out your draft for mobile, keeps your words intact and draws the figures that help readers follow along.',
    'Folio 保留你的原话，把文章排成适合手机阅读的版式。遇到容易混淆的地方，它会画张图帮读者看明白。'
  );
  const download = `<a href="${zip}" download>${t('Download sample ZIP', '下载样例 ZIP')} <span aria-hidden="true">↓</span></a>`;
  const nav = read ? language : [
    `<a class="wide" href="${repo}/tree/main/skills/layout-article">GitHub ↗</a>`,
    language,
    `<a class="install" href="#install">${t('Install', '安装')} ↓</a>`
  ].join('\n      ');
  const header = `<header class="wrap">
    <a class="logo" href="${home}">${logo}</a>
    ${read ? `<span class="stamp">${sample}</span>` : `<a class="parent" href="../${home}">Sidelight</a>`}
    <nav>
      ${nav}
    </nav>
  </header>`;

  const story = `<article id="article">
  ${article}
</article>`;

  const standalone = `<main>
    ${story}
    <footer><a href="${home}#compare">← ${t('Compare with draft', '查看前后对比')}</a>${download}</footer>
  </main>`;

  const copy = (label, content) => `<div class="snippet">
    <h3>${label}</h3><button class="copy" type="button" aria-label="${t('Copy', '复制')} · ${label}">${t('Copy', '复制')}</button>
    <code>${escape(content)}</code>
  </div>`;

  const showcase = `<main class="wrap">
    <div class="spread">
      <section class="pitch">
        <p class="stamp">${t('A Codex skill for writers', '给写作者的 Codex 技能')}</p>
        <h1>${t('Put the <em>picture</em><br>where the<br>question starts.', '读到哪儿<br>容易卡住，<br><em>图</em>就画在哪儿。')}</h1>
        <p class="intro">${intro}</p>
        <div class="links">
          <a class="primary" href="${reader}">${t('Read the article', '打开图文成稿')} →</a>
          <a href="#demo"><span aria-hidden="true">▷</span> ${t('Watch the demo', '观看演示')}</a>
        </div>
      </section>
      <section id="compare" aria-label="${t('Compare three editions', '对照三种版本')}">
        <div class="controls">
          <div role="group" aria-label="${t('View', '查看版本')}">
            <button type="button" data-mode="draft" aria-pressed="false">${t('Draft', '原稿')}</button>
            <button type="button" data-mode="layout" aria-pressed="false">${t('Typeset', '排版后')}</button>
            <button type="button" data-mode="illustrated" aria-pressed="true">${t('Illustrated', '图文成稿')}</button>
          </div>
          <span class="stamp">${sample}</span>
        </div>
        <div class="sheet">
          <pre id="draft" hidden>${escape(source)}</pre>
          ${story}
        </div>
        <div class="notes">
          <span>${t('Same words in all three editions.', '三种版本，正文逐字相同。')}</span>
          ${download}
        </div>
      </section>
    </div>
    <section id="demo">
      <div>
        <span class="stamp">${sample}</span>
        <h2>${t('Watch the second click.', '看清第二次点击。')}</h2>
        <p>${t('Two clicks. Two nearly identical labels. Follow the two paths from a block of text to a figure you can try on your phone.', '两个按钮看似差不多，直到点了第二次。看看 Folio 怎么把一段文字排成一张能在手机上亲手试的对照图。')}</p>
        <a href="${video}" download>${t('Download MP4 · 22 s', '下载 MP4 · 22 秒')} ↓</a>
      </div>
      <div class="player">
        <video controls playsinline preload="none" src="${video}" poster="${cover}" width="1920" height="1080" aria-label="${t('Folio demo', 'Folio 演示')}"></video>
        <button type="button" hidden><span>▶ ${t('Play', '播放')}</span></button>
      </div>
    </section>
    <section id="install">
      <div>
        <span class="stamp">Node.js 18.3+ · npm</span>
        <h2>${t('Try it on a draft.', '用自己的稿子试试。')}</h2>
        <p>${t('Unzip Sidelight and open a terminal in sidelight-main. Run the command once. It fetches rendering tools from npm. Start a new Codex chat, paste the prompt and add your article as text or Markdown.', '解压 Sidelight，在终端进入 sidelight-main，运行一次安装命令。安装器会通过 npm 下载排版工具。新开 Codex 对话，粘贴下方用法，再附上纯文本或 Markdown 原稿。')}</p>
        <a href="${repo}/archive/refs/heads/main.zip">${t('Download Sidelight', '下载 Sidelight')} ↓</a> · <a href="${repo}/blob/main/docs/folio/README${t('', '.zh-CN')}.md">${t('Full guide', '完整指南')} ↗</a>
      </div>
      <div>
        ${copy(t('1. Install Folio', '1. 安装 Folio'), command)}
        ${copy(t('2. Ask Codex', '2. 在 Codex 中使用'), prompt)}
        <span class="sr-only" role="status"></span>
      </div>
    </section>
    <footer>
      <div>
        <h2>${t('Which picture helped?', '哪张图帮到了你？')}</h2>
        <p>${t('What would you cut? How many edits did you make? Would you use Folio again? Please leave out private text.', '哪儿多余？排好之后还改了几处？还会再用吗？请勿附上私人原稿。')}</p>
      </div>
      <a href="${repo}/issues/new?title=Folio%20%E2%80%94%20">${t('Share feedback', '反馈使用体验')} ↗</a>
    </footer>
  </main>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} · Folio</title>
  <meta name="description" content="${escape(read ? blocks[1] : intro)}">
  <link rel="icon" href="mark.svg">
  <link rel="alternate" href="${alt}" hreflang="${other}">
  <link rel="stylesheet" href="folio.css">
  <script defer src="folio.js"></script>
  <noscript><style>
    .controls [role=group], .copy, #reset, .total, .directions b { display:none }
    .track button { pointer-events:none }
  </style></noscript>
</head>
<body class="${read ? 'reader' : 'showcase'}">
  ${header}
  ${read ? standalone : showcase}
</body>
</html>
`;
}

for (const zh of [false, true]) {
  for (const read of [false, true]) {
    const name = read ? (zh ? 'read.zh-CN' : 'read') : (zh ? 'zh-CN' : 'index');
    const file = path.join(site, name + '.html');
    const page = build(zh, read);
    if (process.argv.includes('--check')) {
      if (page !== fs.readFileSync(file, 'utf8')) throw new Error('Rebuild with node tools/folio-site/build.cjs');
    } else {
      fs.writeFileSync(file, page);
    }
  }
}
