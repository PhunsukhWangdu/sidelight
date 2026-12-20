"""Single source for the homepage, copyable example and product film."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parents[1] / 'docs/primer'
REPO = 'https://github.com/PhunsukhWangdu/sidelight'
MARK = '''<svg class="mark" viewBox="0 0 54 48" aria-hidden="true">
<path fill="currentColor" d="M2 10 25 15 25 45 2 38ZM28 15 52 10 52 38 28 45Z"/>
<path fill="#94e5c4" d="M8 4 23 11 23 39 8 32ZM31 11 46 4 46 32 31 39Z"/>
<path fill="currentColor" d="M12 0 25 9 25 39 12 29Z"/></svg>'''


def writing_request(zh):
    if zh:
        return '请把这些材料写成一篇给新手看的文章。先说清核心问题，再一步步解释原因和做法。'
    return 'Turn these notes into an article for beginners. Start with the main question, then explain why it matters and what to do.'


class Example:
    def __init__(self, zh):
        self.zh = zh
        t = self.t
        self.lang = t('en', 'zh-CN')
        self.ext = t('', '.zh-CN')
        self.name = t('index.html', 'zh-CN.html')
        self.request = t('Rewrite this draft for someone sharing AI meeting notes for the first time. Show what to check before hitting send.',
                         '把这篇草稿写给第一次用 AI 整理会议纪要的同事，让他知道发出去之前该检查什么。')
        self.draft = self.paragraphs('meeting-draft')
        self.article = self.paragraphs('meeting')
        self.prompt = self.request + '\n\n' + '\n\n'.join(self.draft)
        self.edits = [
            (t('Title', '标题'), 0, 0, t('The new title gives readers a decision to question.', '把“语义保真性”换成一件读者会追问的事。')),
            (t('Opening', '开头'), 1, 1, t('A colleague is about to act. Now the reader has a reason to check the notes.', '先让读者接到销售的追问，再解释为什么要核对纪要。')),
            (t('Advice', '建议'), 3, 7, t('Three questions readers can use on their next draft.', '把抽象的核验要求写成发纪要前能直接问的三个问题。'))
        ]

    def t(self, en, cn):
        return cn if self.zh else en

    def paragraphs(self, name):
        source = ROOT / 'articles' / (name + self.ext + '.md')
        return source.read_text().strip().removeprefix('# ').split('\n\n')
