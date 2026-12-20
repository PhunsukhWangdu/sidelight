"""Shared branding and writing request for the product page and film."""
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
