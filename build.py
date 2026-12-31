#!/usr/bin/env python3
"""web/ + engine/ + art/ + course/ -> docs/ (GitHub Pages 완성본)과 build/index.html(파일 하나짜리)"""
import base64, gzip, hashlib, json, pathlib, re
R = pathlib.Path(__file__).parent; D = R/'docs'; D.mkdir(exist_ok=True); (R/'build').mkdir(exist_ok=True)
rd = lambda p: (R/p).read_text(); z = lambda p: base64.b64encode(gzip.compress((R/p).read_bytes(), 9, mtime=0)).decode()
secp = rd('vendor/secp256k1.js'); secp = secp[:secp.index('\nexport ')]
tog = rd('web/together.js').replace('/*SECP*/', 'const SECP=(()=>{'+secp+'\nreturn {schnorr}})();').replace('/*NET*/', rd('web/net.js')).replace('/*QR*/', rd('vendor/qrcode.js').split('// UTF-8 text')[0])
app = rd('web/app.js')
TL = ('en', 'ja', 'zh'); lang = rd('web/lang.js').replace('/*DICTS*/', ',\n'.join(f'{l}:{rd(f"web/lang/{l}.js").strip()}' for l in TL))
def course_text(C):  # web/lang.js의 courseText와 같은 차례
    o = {}
    def add(x):
        if isinstance(x, str) and re.search('[가-힣]', x): o.setdefault(x)
    for p in C['parts']:
        add(p['t']); add(p['d'])
        for l in p['L']:
            add(l['t'])
            for q in l['s']:
                for x in q.get('t') or []: add(x)
                add(q.get('q'))
                for x in q.get('o') or []: add(x)
                add(q.get('e'))
                for x in (q.get('note') or {}).values(): add(x)
    for j in C['J']: add(j['k']); add(j['n']); add(j['d'])
    for a, b in C['W']: add(a); add(b)
    return list(o)
CT = course_text(json.loads(rd('course/course.json')))
def tr(l):
    d = json.loads(rd(f'course/lang/{l}.json')); miss = [k for k in CT if k not in d]; assert not miss, (l, miss[:5])
    return f'<script id="tr-{l}" type="application/json">' + json.dumps([d[k] for k in CT], ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>'
for k, v in dict(LANG=lang, RULES=rd('web/rules.js'), TOGETHER=tog, LIB=rd('web/sgf.js'), LEARN=rd('web/learn.js'), COACH=rd('web/coach.js'), PWA=rd('web/pwa.js')).items(): assert f'/*{k}*/' in app, k; app = app.replace(f'/*{k}*/', v)
data = f'<script id="brain">{rd("web/brain.js")}</script>\n<script id="wasm" type="text/plain">{z("engine/engine.wasm")}</script>\n<script id="net" type="text/plain">{z("engine/net.bin")}</script>\n<script id="art" type="application/json">{rd("art/art.json")}</script>\n<script id="course-data" type="application/json">{rd("course/course.json")}</script>\n' + '\n'.join(map(tr, TL))
page = rd('web/page.html').replace('<!--DATA-->', data).replace('/*APP*/', app)
(R/'build/index.html').write_text(page.replace('<!--PWA-->', ''))
pages = page.replace('<!--PWA-->', '<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-192.png"><link rel="icon" href="icon-192.png"><meta name="theme-color" content="#1d4438"><meta name="apple-mobile-web-app-capable" content="yes">')
(D/'index.html').write_text(pages); (D/'.nojekyll').touch(); v = hashlib.sha1(pages.encode()).hexdigest()[:10]; (D/'sw.js').write_text(rd('web/sw.js').replace('VERSION', v))
for l, (tag, name) in dict(ko=('ko', '바둑'), en=('en', 'Go'), ja=('ja', '囲碁'), zh=('zh-Hans', '围棋')).items():
    (D/('manifest.json' if l == 'ko' else f'manifest-{l}.json')).write_text(json.dumps(dict(id='./', name=name, short_name=name, start_url='./', scope='./', display='standalone', orientation='any', background_color='#1d4438', theme_color='#1d4438', lang=tag, icons=[dict(src=f'icon-{s}.png', sizes=f'{s}x{s}', type='image/png', purpose=p) for s in (192, 512) for p in ('any', 'maskable')]), ensure_ascii=False))
print(len(page)//1024, 'KB', v)
