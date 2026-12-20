"""Build both offline pages from the draft, article and shared film example."""
from html import escape
import re

from sample import Example, MARK, REPO, SITE


def prose(paragraphs):
    return '\n'.join('<p>' + re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', escape(p)) + '</p>'
                     for p in paragraphs)


def build(zh):
    sample = Example(zh)
    t, lang, ext = sample.t, sample.lang, sample.ext
    draft, article = sample.draft, sample.article
    files = f'{REPO}/blob/main/examples/primer'
    guide = f'{files}/README{ext}.md#{t("install","安装")}'
    download = f'{REPO}/archive/refs/heads/main.zip'
    star = f'<a class="star" href="{REPO}"><span aria-hidden="true">☆</span>{t("Star on GitHub","去 GitHub 加星")} ↗</a>'
    title = t('Turn a technical<br>draft into a<br><em>beginner’s guide.</em>', '把专业草稿<br>写成<em>入门文章</em>')
    summary = t('Give Primer a topic or draft and tell it who’s reading. In Codex, you get an article that uses familiar examples to explain a difficult idea.',
                '给 Primer 一个话题或一篇草稿，告诉它写给谁看。它会在 Codex 里写出一篇文章，用读者熟悉的例子把难懂的事讲清楚。')

    def snippet(value):
        return f'<div class="snippet"><pre>{escape(value)}</pre><button class="copy" hidden>{t("Copy","复制")}</button></div>'

    buttons, panels = [], []
    for n, (name, i, j, note) in enumerate(sample.edits):
        buttons.append(f'<button aria-controls="edit-{n}" aria-pressed="{str(n == 0).lower()}">{name}</button>')
        after = escape(article[j])
        if n == 2:
            after = after.split('**')[1]
        panels.append(f'''<div id="edit-{n}" class="pair" {'hidden' if n else ''}>
        <div class="label">{t('Draft','原稿')} · {name}</div>
        <blockquote>{escape(draft[i])}</blockquote>
        <div class="label">{t('Primer rewrite','Primer 改写后')}</div>
        <div class="rewrite">{after}</div>
        <p class="note">{note}</p>
      </div>''')
    html = f'''<!doctype html>
<html lang="{lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Primer · {t('A Codex skill for writing beginner’s guides', '把专业草稿写成入门文章的 Codex 技能')} · Sidelight</title>
<meta name="description" content="{escape(summary)}">
<link rel="stylesheet" href="primer.css">
<script defer src="demo.js"></script>
<header class="mast wrap">
  <div class="wordmark">{MARK}Primer</div><a class="byline" href="{REPO}">Sidelight ↗</a>
  <nav><a href="#read">{t('Sample article','读成稿')}</a><a href="#try">{t('Install','安装')}</a><a class="lang" href="{t('zh-CN.html','index.html')}" lang="{t('zh-CN','en')}">{t('中文','EN')}</a>{star}</nav>
</header>
<main>
<section class="wrap hero">
  <div class="pitch">
    <p class="label">{t('A writing skill for Codex','Codex 写作技能')} · $write-primer</p>
    <h1>{title}</h1>
    <p class="lead">{summary}</p>
    <div class="actions"><a href="#try" class="jump">{t('Install Primer','安装 Primer')} ↓</a>
    <a href="#film">{t('Watch the 30s demo','30 秒看改稿')} <span aria-hidden="true">▶</span></a></div>
  </div>
  <div class="manuscript">
    <div class="folio">{t('Sample edit','改稿示例')}
      <div class="choices" role="group" aria-label="{t('Compare a passage','选择对照片段')}" hidden>{''.join(buttons)}</div>
    </div>
    <p class="brief"><code>$write-primer</code> {escape(sample.request)}</p>
    <div class="pages" aria-live="polite" aria-atomic="true">{''.join(panels)}</div>
    <div class="actions"><a href="#read">{t('Compare full texts','对照完整原稿和成稿')} ↓</a>
      <button class="copy" hidden>{t('Copy prompt + draft','复制指令和原稿')}</button></div>
  </div>
</section>
<section id="film" class="screen"><div class="wrap reel">
  <div><p class="label">{t('Product demo · 30 seconds','使用演示 · 30 秒')}</p>
  <h2>{t('From a draft<br>to a reader.', '同一份草稿，<br>怎么改？')}</h2>
  <p>{t('Follow a sample request in Codex, then compare the title and advice in both versions. The film illustrates the workflow. Primer delivers the article.', '看一次模拟改稿。先在 Codex 附上草稿，说明读者要解决的问题，再对照两个版本的标题和建议。你拿到的成品是文章。')}</p>
  <div class="actions"><a href="#try">{t('Try this example','试用同一份材料')} ↓</a><a href="media/primer{ext}.mp4">{t('Open MP4','单独播放')} ↗</a></div></div>
  <video controls playsinline preload="none" poster="media/poster{ext}.jpg" width="1920" height="1080" aria-label="{t('How to use Primer in Codex','在 Codex 里用 Primer 改稿')}">
    <source src="media/primer{ext}.mp4" type="video/mp4">
    <track kind="captions" src="media/primer{ext}.vtt" srclang="{lang}" label="{t('English','简体中文')}">
  </video>
</div></section>
<section class="paper" id="read"><div class="wrap spread">
  <aside>
    <div class="label">{t('Fictional draft','模拟原稿')}</div>
    <h2>{escape(draft[0])}</h2>{prose(draft[1:])}
    <a href="{files}/articles/meeting-draft{ext}.md">{t('Open draft on GitHub','在 GitHub 查看原稿')} ↗</a>
  </aside>
  <article><div class="label">{t('Rewritten article','示例成稿')}</div>
    <h2>{escape(article[0])}</h2>{prose(article[1:])}
    <div class="actions"><a href="#try" class="jump">{t('Try the prompt','试用这条指令')} ↓</a><a href="{REPO}">{t('Sidelight on GitHub','回到 GitHub 仓库')} ↗</a></div>
  </article>
</div></section>
<section id="try" class="wrap install">
  <p class="label">Sidelight &nbsp; / &nbsp; $write-primer</p>
  <h2>{t('Try Primer in Codex', '在 Codex 里试用 Primer')}</h2>
  <h3>{t('1. Install once','1. 安装技能')}</h3>
  <p><a href="{download}">{t('Download Sidelight','下载 Sidelight')}</a>{t(' and unzip it. Open a terminal in <code>sidelight-main</code> and run this with Node.js 18 or later.', ' 并解压。在终端进入 <code>sidelight-main</code> 文件夹，用 Node.js 18 或更高版本运行这条命令。')}</p>
  {snippet('node bin/skill.cjs install write-primer')}
  <p>{t('Look for <code>Installed Primer</code>. Already installed? Skip to step 2.', '看到 <code>Installed Primer</code> 就装好了。已经安装过可以直接看第 2 步。')}</p>
  <h3>{t('2. Start a new Codex chat','2. 新开一个 Codex 对话')}</h3>
  <p>{t('Copy this entire example into the chat and send it. The draft is included.', '复制下面整段内容，粘贴到对话里发送。原稿已经附在指令后面。')}</p>
  {snippet(sample.prompt)}
  <h3>{t('3. Check the article','3. 看看改写结果')}</h3>
  <p>{t('The wording will vary. Can a new colleague tell that Friday was only a proposal? Could they check the next set of notes themselves? To try your own topic, change the reader and replace the draft.', '每次措辞可能不同。读完文章，新同事能看出周五试用还只是个提议吗？下次他知道该核对什么吗？换成自己的材料时，把读者和草稿一起换掉就行。')}</p>
  <div class="actions"><a href="{guide}">{t('Install options and removal','其他安装方式与卸载')} ↗</a><a href="{REPO}/tree/main/skills/write-primer">{t('View skill on GitHub','查看技能源码')} ↗</a></div>
</section>
</main>
<footer><div class="wrap">
  <div><a href="{REPO}">PhunsukhWangdu / sidelight ↗</a>
  <p>{t('If Primer helped you explain something, give Sidelight a ★ on GitHub.', '如果 Primer 帮你把一个难题讲清楚了，欢迎到仓库右上角点一下 Star。')}</p></div>
  {star}
</div><div class="wrap status"><span>{t('Public preview · Fictional example · No reader study yet · No license selected', '公开预览 · 虚构示例 · 尚未真人试读 · 暂未选择许可证')}</span>
  <a href="../{t('index.html','zh-CN.html')}">{t('All Sidelight skills','浏览全部技能')} ↗</a></div></footer>
</html>
'''
    (SITE / sample.name).write_text(html)


if __name__ == '__main__':
    build(False)
    build(True)
