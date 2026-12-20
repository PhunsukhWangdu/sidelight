"""Build two offline pages from the published Markdown and the same interactive example."""
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parents[1] / 'docs/primer'
REPO = 'https://github.com/PhunsukhWangdu/sidelight'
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
    opening = question.strip().split('\n\n', 1)[0]
    concept = t('Turn a technical<br>draft into a<br><em>beginner’s guide.</em>', '把专业草稿<br>写成<em>入门文章</em>')
    description = t('Give Primer a question or a draft and tell it who’s reading. It uses familiar examples to show how the idea works and when the answer changes.', '给 Primer 一个问题或一篇草稿，告诉它写给谁看。它用读者熟悉的例子讲清原理，也写明什么情况下结论会变。')
    example = t('Rewrite this draft about idempotence for someone who uses email but has never written code.', '把这段讲幂等性的草稿写成科普文章，读者会用邮箱，没写过代码。')
    files = f'{REPO}/blob/main/examples/primer'
    download = f'{REPO}/archive/refs/heads/main.zip'
    guide = f'{files}/README{ext}.md#{t("install","安装")}'
    star = f'<a class="star" href="{REPO}"><span aria-hidden="true">☆</span>{t("Star on GitHub","去 GitHub 加星")} ↗</a>'
    def snippet(value):
        return f'<div class="snippet"><pre>{escape(value)}</pre><button class="copy" hidden>{t("Copy","复制")}</button></div>'
    step = t('1. <a href="{zip}">Download Sidelight</a> and unzip it. Open a terminal in <code>sidelight-main</code> and run this once with Node.js 18 or later.',
             '1. <a href="{zip}">下载 Sidelight</a> 并解压。在终端进入 <code>sidelight-main</code> 文件夹，用 Node.js 18 或更高版本运行一次这条命令。')
    html = f'''<!doctype html>
<html lang="{lang}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Primer · {t('A Codex skill for writing beginner’s guides', '把专业草稿写成入门文章的 Codex 技能')} · Sidelight</title>
<meta name="description" content="{escape(description)}">
<link rel="stylesheet" href="primer.css">
<script defer src="demo.js"></script>
<header class="mast wrap">
  <div class="wordmark">{mark}Primer</div><a class="byline" href="{REPO}">Sidelight ↗</a>
  <nav><a href="#read">{t('Sample article','读成稿')}</a><a href="#try">{t('Install','安装')}</a><a class="lang" href="{t('zh-CN.html','index.html')}" lang="{t('zh-CN','en')}">{t('中文','EN')}</a>{star}</nav>
</header>
<main>
<section class="wrap hero">
  <div class="pitch">
    <p class="label">{t('A writing skill for Codex','Codex 写作技能')} · $write-primer</p>
    <h1>{concept}</h1>
    <p class="lead">{description}</p>
    <div class="actions"><a href="#try" class="jump">{t('Install Primer','安装 Primer')} ↓</a>
    <a href="{REPO}/tree/main/skills/write-primer">{t('View skill on GitHub','查看技能源码')} ↗</a></div>
  </div>
  <div class="manuscript">
    <div class="folio"><span>{t('Draft excerpt','技术原稿节选')}</span><a href="{files}/articles/before{ext}.md">{t('Full fictional draft','查看模拟原稿')} ↗</a></div>
    <blockquote>{escape(dense)}</blockquote>
    <p class="brief"><code>$write-primer</code> {example}</p>
    <div class="label">{t('Rewritten opening','Primer 改写后的开头')}</div>
    <h2>{escape(title.lstrip('# '))}</h2>
    <p>{escape(opening)}</p>
    <a href="#read">{t('Read the full article','读完整篇文章')} ↓</a>
  </div>
</section>
<section class="paper" id="read"><div class="wrap spread">
  <aside><div class="label">{t('One change worth a look','原稿里有个陷阱')}</div>
    <blockquote>{t('“The system automatically swallows the second request.”','“系统自然会吞掉第二次请求。”')}</blockquote>
    <small>{t('Unverified claim in the draft','原稿中的推测，缺少依据')}</small>
    <div class="side-note">{t('A dot on a screen can’t tell you how many requests ran. Watch what happens to a colleague’s phone when both taps go through.', '光看蓝点，怎么知道后台执行了几次？成稿让两次点击都生效。留意同事的手机响了几声。')}</div>
    <a href="{files}/articles/before{ext}.md">{t('Compare with the draft','对照原稿')} ↗</a>
  </aside>
  <article><p class="label">{t('Sample article','示例成稿')}</p><h2>{escape(title.lstrip('# '))}</h2>
  {prose(question)}
  <details><summary>{t('See the answer','对一对答案')}</summary>{prose(answer)}</details>
  <p class="source">{t('This inbox is a simplified model. For the HTTP definition only, see','文中界面为简化模型。仅核对 HTTP 定义时参见')} <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2">RFC 9110 §9.2.2</a>.</p>
  <div class="actions"><a class="jump" href="#try">{t('Try Primer in Codex','在 Codex 里试用')} ↓</a><a href="{REPO}">{t('Sidelight on GitHub','回到 GitHub 仓库')} ↗</a></div>
  </article>
</div></section>
<section class="wrap practice" id="practice">
  <div class="pitch">
    <p class="label">{t('Reader exercise','读后练习')}</p>
    <h2>{t('Does the idea travel?', '换个例子，<br>还能判断吗？')}</h2>
    <p>{t('The article goes from an inbox to a volume control. Try both here to see why one repeated result can fool you.', '文章从邮件讲到音量。你可以在这里把文中的操作做一遍，看看为什么两次结果相同，也可能让人误判。')}</p>
    <p class="source">{t('We built this exercise and the <a href="#film">24-second film</a> for this page. Primer itself writes the article.', '互动练习和<a href="#film">24 秒短片</a>是为这个网页制作的。你在 Codex 里用 Primer 得到的是文章。')}</p>
  </div>
  <section class="sheet" aria-label="{t('Interactive exercise','互动练习')}">
    <div class="folio"><span class="issue"></span><span>{t('Fictional inbox and volume controls', '模拟操作')}</span><button id="reset">{reset}{t('Reset','重来')}</button></div>
    <h2 id="task"></h2>
    <p id="assume"></p>
    <div id="steps"></div>
    <div class="verdict" aria-live="polite" aria-atomic="true"><p id="hint"></p><button id="next" hidden></button></div>
  </section>
</section>
<section id="film" class="screen"><div class="wrap reel">
  <div><p class="label">{t('Short film  /  24 sec','短片  /  24 秒')}</p><h2>{t('From a formula<br>to a finger tap.', '从一行公式，<br>到手指一点。')}</h2>
    <p>{t('Pause at the volume controls. Write down two numbers for each button.', '看到音量按钮时，停一下。给每个按钮写下两个数。')}</p>
    <a href="media/primer{ext}.mp4">{t('Open video','单独播放')} ↗</a></div>
  <video controls playsinline preload="none" poster="media/poster{ext}.jpg" width="1920" height="1080" aria-label="{t('Animation of the article example','文章配套动画')}">
    <source src="media/primer{ext}.mp4" type="video/mp4">
    <track kind="captions" src="media/primer{ext}.vtt" srclang="{lang}" label="{t('English','简体中文')}">
  </video>
</div></section>
<section id="try" class="wrap install"><p class="label">Sidelight &nbsp; / &nbsp; $write-primer</p>
  <h2>{t('Install Primer for Codex', '在 Codex 里安装 Primer')}</h2>
  <p>{step.format(zip=download)}</p>
  {snippet('node bin/skill.cjs install write-primer')}
  <p>{t('2. Open a new Codex chat. Paste this request, then add your draft.', '2. 新开一个 Codex 对话，粘贴这句话，再附上你的草稿。')}</p>
  {snippet(t('$write-primer Rewrite the draft below for someone new to the subject. Use an everyday example and explain when the conclusion would change.', '$write-primer 把下面这篇草稿写给第一次接触这个话题的人。用一个生活中的例子讲清原理，再说说什么情况下结论会变。'))}
  <p><a href="{guide}">{t('Installation options and removal','其他安装方式和卸载说明')} ↗</a></p>
</section>
</main>
<footer><div class="wrap">
  <div><a href="{REPO}">PhunsukhWangdu / sidelight ↗</a>
  <p>{t('If Primer helped you explain something, give Sidelight a ★ on GitHub.', '如果 Primer 帮你把一个难题讲清楚了，欢迎到仓库右上角点一下 Star。')}</p></div>
  {star}
</div><div class="wrap status"><span>{t('Public preview · Fictional inputs · No reader study yet · No license selected', '公开预览 · 合成素材 · 尚未真人试读 · 暂未选择许可证')}</span>
  <a href="../{t('index.html','zh-CN.html')}">{t('All Sidelight skills','浏览全部技能')} ↗</a></div></footer>
</html>
'''
    (SITE / name).write_text(html)


if __name__ == '__main__':
    build(False)
    build(True)
