"""Check the actual offline page, PNG fallback and a loopback static deployment."""
import argparse
import json
import subprocess
import threading
from urllib.parse import unquote
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parents[1]
CASES = json.loads((HERE / 'cases.json').read_text())
DEMO = (HERE / 'index.html').as_uri()
RENDER = HERE.parents[1] / 'skills/answer-map/scripts/render.cjs'
REPO = 'https://github.com/PhunsukhWangdu/sidelight'
# Measure foreground against the first opaque ancestor, excluding decorative grid dots.
MEASURE = """() => {
 const elements = [...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length);
 const issues=[];
 const rgb=s=>s.match(/[0-9.]+/g).map(Number);
 const lum=c=>c.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
    .reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 let min=100;
 if(document.documentElement.scrollWidth>innerWidth)issues.push('page overflow');
 for(const e of elements){
   if(e.clientWidth && e.scrollWidth>e.clientWidth+2)issues.push('overflow '+e.className);
   if(!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
   let bg=e;
   while(bg.parentElement && rgb(getComputedStyle(bg).backgroundColor)[3]===0)bg=bg.parentElement;
   let a=lum(rgb(getComputedStyle(e).color)),b=lum(rgb(getComputedStyle(bg).backgroundColor));
   const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   if(ratio<4.5)issues.push('contrast '+e.textContent.slice(0,20)+' '+ratio);
   min=Math.min(min,ratio);
 }
 const boxes=[...document.querySelectorAll('.am-node,.am-caption')].map(e=>e.getBoundingClientRect());
 for(const [i,r] of boxes.entries())for(const b of boxes.slice(i+1)){
   if(Math.min(r.right,b.right)-Math.max(r.left,b.left)>1 &&
      Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1)issues.push('node overlap');
 }
 return {min,issues};
}"""


def check(page):
    result = page.evaluate(MEASURE)
    assert not result['issues'], (page.url, page.viewport_size, result)
    return result['min']


def states(browser, shots):
    count, minimum = 0, 100
    for width,height in [(320,568), (390,844), (1024,768), (1440,900)]:
        for scheme in ['light','dark']:
            mobile = width < 700
            page = browser.new_page(viewport=dict(width=width, height=height), color_scheme=scheme,
                                    is_mobile=mobile, has_touch=mobile, reduced_motion='reduce', offline=True)
            errors = []
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
            page.goto(DEMO, wait_until='networkidle')
            assert page.locator('a:not([id])').evaluate_all('(links)=>links.map(a=>a.href)') == [REPO, REPO.rsplit('/',1)[0]]
            assert not page.locator('a[download], a[href*=".zip"]').count()
            if mobile:
                expect(page.locator('#long')).to_be_hidden()
                page.locator('summary').tap()
                expect(page.locator('#long')).to_be_visible()
                check(page)
                page.locator('summary').tap()
            for lang in ['en','zh-CN']:
                if lang!='en':
                    page.locator('#language').click()
                    expect(page.locator('html')).to_have_attribute('lang',lang)
                source_link = page.locator('header #get')
                expect(source_link).to_have_attribute('href',REPO+'/tree/main/skills/answer-map')
                expect(source_link).to_have_text('去 GitHub 获取技能' if lang=='zh-CN' else 'Get skill on GitHub')
                guide = REPO+'/blob/main/examples/sketch/'+('README.zh-CN.md#安装' if lang=='zh-CN' else 'README.md#install')
                for selector in ['header #guide','footer #footGuide']:
                    assert unquote(page.locator(selector).get_attribute('href')) == guide
                for link in [source_link, page.locator('header #guide')]:
                    expect(link).to_be_visible()
                    box = link.bounding_box()
                    assert 0 <= box['y'] and box['y'] + box['height'] <= height
                    assert box['height'] >= 44
                for name in ['rollout','radar']:
                    page.locator('#'+name).click()
                    case = CASES[name][lang]
                    expect(page.locator('#long')).to_have_text(case['original'])
                    for phase in ['before','after']:
                        state=case[phase]
                        expect(page.locator('#change')).to_have_attribute('aria-pressed',str(phase=='after').lower())
                        expect(page.locator('#verdict')).to_have_text(state['conclusion'])
                        expect(page.locator('.am-node')).to_have_count(5)
                        m=state['map']
                        paths=m['nodes']+[x for branch in m['branches'] for x in branch['nodes']]+m.get('after',[])
                        for node in paths:
                            expect(page.locator(f'.am-node[data-id="{node["id"]}"]')).to_contain_text(node['text'])
                        for i,branch in enumerate(m['branches']):
                            expect(page.locator('.am-caption').nth(i)).to_contain_text(branch['label'])
                        if name=='rollout':
                            expect(page.locator('.am-selected .am-node')).to_have_attribute('data-id','4' if phase=='after' else '5')
                        minimum=min(minimum,check(page))
                        if shots:
                            page.screenshot(path=shots/f'{width}.{scheme}.{lang}.{name}.{phase}.png',full_page=True)
                        count+=1
                        target=page.locator('[data-id="2"]')
                        target.tap() if mobile else target.click()
                        expect(page.locator('#reason')).to_contain_text(case['evidence'][1])
                        expect(page.locator('.am-node[aria-pressed=true]')).to_have_count(1)
                        assert check(page)>=4.5
                        target.press('Enter')
                        expect(page.locator('#reason')).to_be_hidden()
                        page.locator('#change').click()
                    expect(page.locator('#change')).to_have_attribute('aria-pressed','false')
                    expect(page.locator('#verdict')).to_have_text(case['before']['conclusion'])
            assert not errors,errors
            page.close()
    print(f'{count} offline states, lowest measured text contrast {minimum:.2f}:1')


def local_maps(browser, temp, shots):
    long_text = '</div><script>alert(1)</script> & "甲"'+'永不截断'*25+'X'*90
    inputs = [CASES['radar'][lang][s]['map'] for lang in ['zh-CN','en'] for s in ['before','after']]
    inputs += [
        dict(lang='zh-CN',nodes=[dict(id=1,text='日志有一次重试'),dict(id=2,text='再次扣款',kind='unknown',unverified=True)]),
        dict(compare=True,branches=[dict(label='One',nodes=[dict(id=1,text=long_text)]),
                                    dict(label='Two',nodes=[dict(id=4,text='Needs review',kind='fault')])])]
    for scheme in ['light','dark']:
        page=browser.new_page(viewport={'width':390,'height':120},color_scheme=scheme,offline=True)
        for i,data in enumerate(inputs):
            out=temp/'map.html'
            out.write_bytes(subprocess.check_output(['node',str(RENDER)],input=json.dumps(data).encode()))
            page.goto(out.as_uri())
            assert page.locator('script').count()==0
            if i==5:
                assert long_text==page.locator('.am-text').first.text_content()
            check(page)
            if shots and scheme=='light' and i<4:
                name=['radar.before','radar.after','radar.before.en','radar.after.en'][i]
                page.screenshot(path=shots/f'{name}.png',full_page=True)
            if shots:
                page.screenshot(path=shots/f'local-{scheme}-{i}.png',full_page=True)
        page.close()
    print('12 standalone renderer checks, including long literal labels')


def web(browser):
    with ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=HERE)) as server:
        thread=threading.Thread(target=server.serve_forever,daemon=True)
        thread.start()
        try:
            page=browser.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/index.html#zh-CN/radar/after',wait_until='networkidle')
            expect(page.locator('[data-id="5"]')).to_contain_text('暂停技能提醒')
            page.locator('#language').click()
            expect(page.locator('[data-id="5"]')).to_contain_text('Pause skill reminders')
            check(page)
            page.close()
        finally:
            server.shutdown()
            thread.join()
    print('Static HTTP deep link and language switch passed')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--shots',type=Path,help='optional folder for visual inspection')
    args=parser.parse_args()
    if args.shots:
        args.shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw, TemporaryDirectory() as folder:
        chrome=pw.chromium.launch(channel='chrome',headless=True)
        try:
            print('Chrome',chrome.version)
            states(chrome,args.shots)
            local_maps(chrome,Path(folder),args.shots)
            web(chrome)
        finally:
            chrome.close()
