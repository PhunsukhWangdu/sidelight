"""Build both offline pages from the draft, article and shared film example."""
from html import escape
import re

from sample import Example, MARK, REPO, SITE, writing_request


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
    title = t('Scattered notes.<br>One <em>clear article.</em>', '把零散材料<br>写成一篇<br><em>读得懂的文章</em>')
    summary = t('Give Primer your notes, chat excerpts or a rough draft. Tell it who’s reading. It finds the main question and connects the ideas in an order a newcomer can follow.',
                '把笔记、聊天摘录或草稿交给 Primer，告诉它写给谁看。它会找出核心问题，合并重复的观点，按新手能跟上的顺序讲清来龙去脉。')
    skill = f'{REPO}/tree/main/skills/write-primer'

    def snippet(key, value):
        return f'<div class="snippet"><pre id="{key}">{escape(value)}</pre><button class="copy" data-copy="{key}" hidden>{t("Copy","复制")}</button></div>'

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
<title>Primer · {t('Turn scattered material into a clear article', '把零散材料写成一篇读得懂的文章')} · Sidelight</title>
<meta name="description" content="{escape(summary)}">
<link rel="stylesheet" href="primer.css">
<script defer src="demo.js"></script>
<header class="mast wrap">
  <div class="wordmark">{MARK}Primer</div><a class="byline" href="{REPO}">Sidelight ↗</a>
  <nav><a href="#read">{t('Sample article','看样稿')}</a><a href="#try">{t('Install','安装')}</a><a class="lang" href="{t('zh-CN.html','index.html')}" lang="{t('zh-CN','en')}">{t('中文','EN')}</a>{star}</nav>
</header>
<main>
<section class="wrap hero">
  <div class="pitch">
    <p class="label">{t('AI writing skill','AI 写作技能')} · Primer</p>
    <h1>{title}</h1>
    <p class="lead">{summary}</p>
    <div class="actions"><a href="#try" class="jump">{t('Get Primer','获取 Primer')} ↓</a>
    <a href="#read">{t('Read a sample','看完整样稿')} ↓</a></div>
  </div>
  <div id="film">
    <video controls playsinline preload="none" poster="media/poster{ext}.jpg" width="1920" height="1080" aria-label="{t('How to turn scattered material into an article with Primer','用 Primer 把零散材料写成文章')}">
      <source src="media/primer{ext}.mp4" type="video/mp4">
      <track kind="captions" src="media/primer{ext}.vtt" srclang="{lang}" label="{t('English','简体中文')}">
    </video>
    <div class="film-actions"><button class="play" hidden>{t('▶ Watch the 30s overview','▶ 30 秒看懂怎么用')}</button>
    <a href="media/primer{ext}.mp4">{t('Open MP4','单独播放')} ↗</a></div>
  </div>
</section>
<section class="screen"><div class="wrap reel">
  <div><p class="label">{t('How to use it','使用方法')}</p>
  <h2>{t('Who are you writing for?', '这篇文章，<br>写给谁看？')}</h2></div>
  <div><p>{t('With Primer installed, select it in your AI assistant. Paste the material you want it to use and add a request like this.', '安装后，在 AI 助手里选用 Primer。把这次要用的材料贴进去，再加上这句话。')}</p>
    {snippet('request',writing_request(zh))}
    <p>{t('You get a complete article. If a paragraph is hard to follow, point it out and ask for a clearer explanation.', '你会得到一篇完整的文章。哪一段没读懂，可以直接指出来，让 Primer 换个讲法。')}</p></div>
</div></section>
<section id="try" class="wrap install">
  <p class="label">Sidelight &nbsp; / &nbsp; write-primer</p>
  <h2>{t('Get Primer','获取 Primer')}</h2>
  <p><a href="{download}">{t('Download Sidelight','下载 Sidelight')}</a>{t(' and unzip it. The complete skill is in ', ' 并解压。完整技能在 ')}<a href="{skill}"><code>skills/write-primer/</code></a>{t('. Keep its reference files with SKILL.md.', '，请保留 SKILL.md 和同目录下的参考文件。')}</p>
  <details open><summary>{t('Codex · tested installer','Codex 安装方式 · 已验证')}</summary>
    <p>{t('Open a terminal in <code>sidelight-main</code>. Run this once with Node.js 18 or later.', '在终端进入 <code>sidelight-main</code>，用 Node.js 18 或更高版本运行一次。')}</p>
    {snippet('command','node bin/skill.cjs install write-primer')}
    <p>{t('Look for <code>Installed Primer</code>. In a new chat, type <code>$write-primer</code>, then paste your request and material or the complete sample below.', '看到 <code>Installed Primer</code> 就装好了。新开对话，输入 <code>$write-primer</code>，再粘贴你的要求和材料，或使用下方完整试稿。')}</p>
    <a href="{guide}">{t('Project install and removal','项目安装与卸载说明')} ↗</a>
  </details>
  <details><summary>{t('Other AI assistants · check compatibility','其他 AI 助手 · 先确认兼容性')}</summary>
    <p>{t('If your tool supports SKILL.md folders, follow its own import instructions for the whole write-primer folder. Installation and invocation vary by tool. We have not verified other clients.', '如果你的工具支持导入 SKILL.md 技能目录，请按它的说明加载整个 write-primer 文件夹。安装命令和调用方式因工具而异，其他客户端尚未实测。')}</p>
  </details>
  <div class="actions"><a class="jump" href="#read">{t('Try a complete sample','用完整样稿试一次')} ↓</a><a href="{REPO}">{t('GitHub repository','返回 GitHub 仓库')} ↗</a></div>
</section>
<details class="paper" id="read">
  <summary class="wrap">{t('Optional writing sample · compare the draft and article', '选读样稿 · 对照原始材料和完整文章')}</summary>
  <div class="wrap review">
  <div><p class="label">{t('Sample assignment','试稿任务')}</p>
    <h2>{t('A guide for a new colleague', '给新同事写一篇入门指南')}</h2>
    <p>{t('This fictional draft is about checking AI meeting notes. The writer wants a first-time reader to know what to verify before sharing them.', '这份虚构材料讨论的是如何核对 AI 生成的会议纪要。写作目标是让第一次整理纪要的人知道，发出去前该核对什么。')}</p>
    <p>{t('Select Primer, copy the request and source material together and send them in a new chat. Compare the result below. Wording may vary.', '在新对话里选用 Primer，复制指令和原稿并发送。可以用下面的成稿作对照，每次措辞可能不同。')}</p>
    <button class="copy jump" data-copy="trial" hidden>{t('Copy request + draft','复制指令和原稿')}</button>
    <details class="trial-text"><summary>{t('View the complete message','查看完整试用消息')}</summary><pre id="trial">{escape(sample.prompt)}</pre></details>
  </div>
  <div class="manuscript">
    <div class="folio">{t('Sample edit','改稿示例')}
      <div class="choices" role="group" aria-label="{t('Compare a passage','选择对照片段')}" hidden>{''.join(buttons)}</div>
    </div>
    <p class="brief">{escape(sample.request)}</p>
    <div class="pages" aria-live="polite" aria-atomic="true">{''.join(panels)}</div>
    <a href="#texts">{t('Compare full texts','对照完整原稿和成稿')} ↓</a>
  </div></div>
  <div id="texts" class="wrap spread">
  <aside>
    <div class="label">{t('Fictional draft','模拟原稿')}</div>
    <h2>{escape(draft[0])}</h2>{prose(draft[1:])}
    <a href="{files}/articles/meeting-draft{ext}.md">{t('Open draft on GitHub','在 GitHub 查看原稿')} ↗</a>
  </aside>
  <article><div class="label">{t('Rewritten article','示例成稿')}</div>
    <h2>{escape(article[0])}</h2>{prose(article[1:])}
    <div class="actions"><a href="#try" class="jump">{t('Get Primer','获取 Primer')} ↑</a><a href="{REPO}">{t('Sidelight on GitHub','回到 GitHub 仓库')} ↗</a></div>
  </article>
  </div>
</details>
</main>
<footer><div class="wrap">
  <div><a href="{REPO}">PhunsukhWangdu / sidelight ↗</a>
  <p>{t('If Primer helped you explain something, give Sidelight a ★ on GitHub.', '如果 Primer 帮你把一个难题讲清楚了，欢迎到仓库右上角点一下 Star。')}</p></div>
  {star}
</div><div class="wrap status"><span>{t('Public preview · No reader study yet · No license selected', '公开预览 · 尚未真人试读 · 暂未选择许可证')}</span>
  <a href="../{t('index.html','zh-CN.html')}">{t('All Sidelight skills','浏览全部技能')} ↗</a></div></footer>
</html>
'''
    (SITE / sample.name).write_text(html)


if __name__ == '__main__':
    build(False)
    build(True)
