"""Build two offline pages from the published Markdown and the same interactive example."""
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parents[1] / 'docs/primer'
mark = '''<svg class="mark" viewBox="0 0 54 48" aria-hidden="true">
<path fill="currentColor" d="M2 10 25 15 25 45 2 38ZM28 15 52 10 52 38 28 45Z"/>
<path fill="#94e5c4" d="M8 4 23 11 23 39 8 32ZM31 11 46 4 46 32 31 39Z"/>
<path fill="currentColor" d="M12 0 25 9 25 39 12 29Z"/></svg>'''
reset = '''<svg width="19" height="19" viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v6h6M3.3 9a8 8 0 1 1 1 7"/></svg>'''


def prose(text):
    """Only the paragraphs, headings, emphasis and one table in the demo articles."""
    out = []
    for block in text.strip().split('\n\n'):
        block = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', escape(block))
        if block.startswith('|'):
            rows = block.splitlines()
            def cells(row, tag):
                return '<tr>' + ''.join(f'<{tag}>{c.strip()}</{tag}>' for c in row.strip('|').split('|')) + '</tr>'
            out.append('<table><thead>' + cells(rows[0], 'th') + '</thead><tbody>' +
                       ''.join(cells(row, 'td') for row in rows[2:]) + '</tbody></table>')
        elif block.startswith('#'):
            out.append('<h3>' + block.lstrip('# ') + '</h3>')
        else:
            out.append(f'<p>{block}</p>')
    return '\n'.join(out)


def build(zh):
    def t(en, cn):
        return cn if zh else en
    ext = t('', '.zh-CN')
    lang = t('en', 'zh-CN')
    name = t('index.html', 'zh-CN.html')
    def article(stem):
        return (ROOT / 'articles' / (stem + ext + '.md')).read_text().strip()
    title, body = article('read').split('\n\n', 1)
    question, answer = body.split('\n---\n')
    dense = article('before').split('\n\n')[1].split('。' if zh else '. ')[0] + t('.', '。')
    concept = t('Write for<br><em>beginners.</em>', '写给<em>新手</em><br>也能看懂。')
    mark_name = f'<div class="wordmark">{mark}Primer</div>'
    sample = t('Synthetic example', '合成示例')
    html = f'''<!doctype html>
<html lang="{lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Primer · {t('Write for beginners', '把难懂的概念写成入门文章')}</title>
<link rel="stylesheet" href="primer.css">
<script defer src="demo.js"></script>
<header class="mast wrap">
  {mark_name}<a class="byline" href="https://phunsukhwangdu.github.io/sidelight/{t('', 'zh-CN.html')}">Sidelight</a>
  <nav><a href="#read">{t('Article','读原文')}</a><a href="#film">{t('Watch','看短片')}</a><a href="#try">{t('Install','安装')}</a><a class="lang" href="{t('zh-CN.html','index.html')}" lang="{t('zh-CN','en')}">{t('中文','EN')}</a></nav>
</header>
<main>
<section class="wrap hero">
  <div class="pitch">
    <p class="label">{t('A writing skill for Codex','为普通读者写作的 Codex 技能')}</p>
    <h1>{concept}</h1>
    <p class="lead">{t('Primer turns technical ideas into articles that start with a familiar example and build up to the underlying rule.', 'Primer 从读者熟悉的情境讲起，一步步引出原理，把专业内容写成入门文章。')}</p>
    <p class="promise">{t('Try an example about repeated actions. Which button could make an email unread again if you tap it twice?', '试读这篇讲重复操作的文章。连点两次，哪个按钮会让邮件变回未读？')}</p>
    <a href="#read" class="jump">{t('Read the full piece','读完整篇文章')} <span>↓</span></a>
  </div>
  <section class="sheet" aria-label="{t('Interactive example','互动示例')}">
    <div class="folio"><span class="issue"></span><span>{sample}</span><button id="reset">{reset}{t('Reset','重来')}</button></div>
    <h2 id="task"></h2>
    <p id="assume"></p>
    <div id="steps"></div>
    <div class="verdict" aria-live="polite" aria-atomic="true"><p id="hint"></p><button id="next" hidden></button></div>
    <noscript>{t('The buttons need JavaScript. The article below works without it.', '按钮需启用 JavaScript。下方文章可以直接阅读。')}</noscript>
  </section>
</section>
<section class="paper" id="read"><div class="wrap spread">
  <aside><div class="label">{t('Before the edit','改写之前')}</div>
    <blockquote>{dense}</blockquote>
    <small>{t('Synthetic draft · excerpt','合成原稿节选')}</small>
    <div class="side-note">{t('What does the second f do? Watch the blue dot.', '第二个 f 做了什么？<br>盯住那个小蓝点。')}</div>
  </aside>
  <article><p class="label">{t('The article  /  01','改写成稿  /  01')}</p><h2>{escape(title.lstrip('# '))}</h2>
  {prose(question)}
  <details><summary>{t('See the answer','对一对答案')}</summary>{prose(answer)}</details>
  <p class="source">{t('This inbox is a simplified model. For the HTTP definition only, see','文中界面为简化模型。仅核对 HTTP 定义时参见')} <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">RFC 9110 §9.2.2</a>.</p>
  </article>
</div></section>
<section id="film" class="screen"><div class="wrap reel">
  <div><p class="label">{t('Short film  /  24 sec','短片  /  24 秒')}</p><h2>{t('From a formula<br>to a finger tap.', '从一行公式，<br>到手指一点。')}</h2>
    <p>{t('Pause at the volume controls. Write down two numbers for each button.', '看到音量按钮时，停一下。给每个按钮写下两个数。')}</p>
    <a href="media/primer{ext}.mp4">{t('Open video','单独播放')} ↗</a></div>
  <video controls playsinline preload="none" poster="media/poster{ext}.jpg" width="1920" height="1080" aria-label="{t('Primer demonstration','Primer 演示')}">
    <source src="media/primer{ext}.mp4" type="video/mp4">
    <track kind="captions" src="media/primer{ext}.vtt" srclang="{lang}" label="{t('English','简体中文')}">
  </video>
</div></section>
<section id="try" class="wrap install"><p class="label">Sidelight &nbsp; / &nbsp; $write-primer</p>
  <h2>{t('Bring a question of your own.', '换成你自己的难题。')}</h2>
  <p>{t('1. Download and unzip Sidelight. Open a terminal in sidelight-main. With Node.js 18+, install Primer once for all your projects.', '1. 下载并解压 Sidelight，打开终端进入 sidelight-main 文件夹，用 Node.js 18 或更高版本给所有项目安装 Primer。')}</p>
  <pre>node bin/skill.cjs install write-primer</pre>
  <p>{t('2. Start a new Codex chat. Paste this question.', '2. 新开一个 Codex 对话，粘贴这个问题。')}</p>
  <pre>$write-primer {t('Two buses carry 10 and 30 people. Everyone rides the whole route. Why do the two buses average 20 riders, while the average rider reports 25 people on board including themselves?', '两班公交车分别坐了 10 人和 30 人，大家从起点坐到终点。为什么平均每班坐了 20 人，而每位乘客报告的车上人数（含自己）平均却是 25？')}</pre>
  <p><a href="https://github.com/PhunsukhWangdu/sidelight/blob/main/examples/primer/README{ext}.md">{t('Project-only install and removal', '只给一个项目安装及移除方法')} ↗</a>　·　<a href="https://github.com/PhunsukhWangdu/sidelight/archive/refs/heads/main.zip">{t('Download Sidelight', '下载 Sidelight')} ↓</a></p>
  <p class="status">{t('Public preview · Fictional inputs · No reader study yet · No license selected', '公开预览 · 合成素材 · 尚未真人试读 · 暂未选择许可证')}</p>
</section>
</main>
</html>
'''
    (SITE / name).write_text(html)


if __name__ == '__main__':
    build(False)
    build(True)
