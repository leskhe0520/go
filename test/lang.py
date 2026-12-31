#!/usr/bin/env python3
"""말마다 모든 강의 단계, 문제집, 사전, 창, 안내 글을 열어 보고 한국어가 남았는지, 자리 표시가 새지 않는지 본다"""
import re, sys, pathlib
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.parent; src=(R/'build/index.html').read_text(); mk='// ───────── 시작 ─────────'; assert mk in src
T=pathlib.Path('/tmp/lang_test.html'); T.write_text(src.replace(mk,'window.__e=s=>eval(s);\n'+mk))
JS=r"""()=>{const H=/[가-힣]|undefined|NaN|\{\d\}|\[object/,o=[];const w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();)if(H.test(n.data)&&!n.parentElement.closest('script,style,#o-lang'))o.push(n.data.trim());
for(const e of document.querySelectorAll('[aria-label],[title],[placeholder]'))for(const a of['aria-label','title','placeholder'])if(H.test(e.getAttribute(a)||''))o.push(a+':'+e.getAttribute(a));return o}"""
bad=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for loc in (sys.argv[1:] or ['en-US','ja-JP','zh-CN']):
        pg=b.new_context(locale=loc,viewport=dict(width=1300,height=900)).new_page(); L=loc[:2]; pg.on('pageerror',lambda e:print('ERR',e)); pg.goto(f'file://{T}'); pg.wait_for_function('document.body.dataset.ready',timeout=60000); pg.wait_for_timeout(800)
        E=lambda s:pg.evaluate('s=>__e(s)',s)
        seen=set()
        def chk(w):
            global bad
            for x in pg.evaluate(JS):
                if x not in seen: seen.add(x); bad+=1; print(L,w,x[:140])
        chk('첫 화면'); pg.click('#new')
        for v in ('duo','net','ai'): pg.click(f'label:has(input[value={v}])'); chk('새 대국 '+v)
        for i in range(1,11): pg.evaluate(f"level.value={i};form.dispatchEvent(new Event('input'))"); pg.evaluate(f"hc.value={i%10};form.dispatchEvent(new Event('input'))"); chk('단계')
        pg.click('#cancel'); pg.click('#open'); chk('기보함'); pg.click('#keepCur') if pg.is_enabled('#keepCur') else None; chk('기보함'); pg.click('#libx')
        E("$('dins').showModal();$('inst').onclick&&0"); E("$('dins').close()")
        pg.click('#learn'); chk('강의 목록')
        r=E(r"""(()=>{const bad=[],H=/[가-힣]|undefined|\{\d\}/,q=(w)=>{const t=$('lesson').innerText;if(H.test(t))bad.push(w+': '+t.split('\n').filter(x=>H.test(x)).join('/').slice(0,160))};let n=0;const all=LES.map(l=>()=>openLesson(l.id)).concat(CO.J.map((_,i)=>()=>openOp(i)),BOOKS.map(b=>()=>openBook(b[0],CO.P[b[0]].slice(0,b[0]=='count'?99:12).map((_,i)=>[b[0],i]))));
          for(const f of all){f();for(let i=0;i<T.s.length;i++){step(i);q(T.t+' '+i);n++;if(T.seq){while(T.k<T.seq.length){addStone(T.seq[T.k++]);T.msg=caption(last()-1);drawLesson();q(T.t+' 수')}}if(T.c.e!==undefined&&T.c.k){T.msg=CT(T.c.e);T.solved=true;drawLesson();q(T.t+' 답')}clearTimeout(T.tm)}T.end=true;T.c={t:[]};T.msg='';drawLesson();q('끝');leave(true)}return{n,bad:[...new Set(bad)]}})()""")
        print(L,'강의 단계',r['n'],'문제',len(r['bad'])); bad+=len(r['bad']); [print(' ',x) for x in r['bad'][:20]]
        E('closeCourse()'); pg.wait_for_timeout(300)
        # 두는 까닭과 수 이름: 판을 아무렇게나 두어 가며 모두 모은다
        r=E(r"""(()=>{const o=new Set;for(const z of[9,13,19])for(let g=0;g<12;g++){let s=scene0({z,first:1});for(let i=0;i<z*z*.7;i++){const c=[];for(let p=0;p<z*z;p++)if(typeof after(s,p)!='string')c.push(p);const near=c.filter(p=>nbr(z)[p].some(q=>s.b[q]));const l=Math.random()<.75&&near.length?near:c;if(!l.length)break;const p=l[Math.random()*l.length|0],n=nameOf(s,p,s.to);G={...G,z};o.add(mv(p,n,s.to).replace(/[A-T]\d+/,'P'));for(const x of reasons(s,p,s.to))o.add(x.replace(/\d+/g,'#'));if(/^(젖힘|단수|이음|끊음|마늘모|붙임)$/.test(n))o.add(tellName(n));s=after(s,p)}}return[...o].sort()})()""")
        h=[x for x in r if re.search('[가-힣]|undefined|{',x)]; bad+=len(h); print(L,'수와 까닭',len(r),h)
        if '-v' in sys.argv: print('\n'.join(r))
        pathlib.Path(f'/tmp/reasons_{L}.txt').write_text('\n'.join(r))
        # 한 판을 두고 분석까지
        pg.reload(); pg.wait_for_function('document.body.dataset.ready',timeout=60000); pg.wait_for_timeout(500)
        says=set()
        E("(()=>{opt.tips=true;opt.coach=true;stop();G={v:1,mode:'ai',level:2,me:1,rule:0,z:9,hc:0,komi:6.5,set:[],first:1,m:[],ev:[]};rebuild();save();draw();next()})()")
        for c in [40,80,72,0,8,42,31,20,60,24,33,51,49,58]:
            pg.wait_for_function("__e('myTurn()&&!busy||!!askq||!!ended')",timeout=40000); says.add(E("$('ask').hidden?$('say').textContent:$('ask').innerText")); chk('대국')
            if E('!!askq'): pg.click('#ask [data-q="1"]'); pg.wait_for_function("__e('myTurn()&&!busy||!!ended')",timeout=40000)
            E(f"typeof after(S[last()],{c})!='string'&&play({c})")
        pg.wait_for_function("__e('myTurn()&&!busy||!!askq')",timeout=40000)
        if E('!!askq'): pg.click('#ask [data-q="1"]'); pg.wait_for_function("__e('myTurn()&&!busy')",timeout=40000)
        pg.click('#hint'); pg.wait_for_function("__e('!busy')",timeout=40000); says.add(E("$('say').textContent")); chk('훈수'); pg.wait_for_timeout(2500); chk('추천'); says.add(E("$('tips').innerText"))
        pg.click('#resign'); pg.click('#resign'); pg.wait_for_timeout(600); chk('끝'); says.add(E("$('end').innerText")); pg.click('#endReview'); pg.wait_for_function("__e('!busy&&!!G.best')",timeout=90000); pg.wait_for_timeout(4000)
        for i in range(1,E('last()')+1): E(f'show({i})'); pg.wait_for_timeout(700 if E(f"/실수/.test(mark({i}))") else 30); chk('복기'); says.add(E("$('say').textContent+' ▶ '+$('whyText').innerText"))
        E('show(0)'); chk('복기'); says.add(E("$('whyText').innerText")); pg.click('#open'); pg.click('#keepCur'); chk('보관'); says.add(E("$('liblist').innerText")); pg.click('#libx')
        if pg.is_visible('#fixBad'): pg.click('#fixBad'); chk('실수 고치기'); says.add(E("$('lesson').innerText")); pg.click('#lexit')
        E("(()=>{stop();G.resign=0;delete G.resign;G.sc={dead:[],ok:false};rebuild();draw()})()"); chk('계가'); says.add(E("$('say').textContent")); pg.click('#scoreOk'); pg.wait_for_timeout(600); chk('계가 끝'); says.add(E("$('end').innerText"))
        pathlib.Path(f'/tmp/says_{L}.txt').write_text('\n---\n'.join(sorted(says)))
        # 그 자리에서 말을 바꾸면 바로 바뀌고, 다시 열어도 남는다
        E("$('end').hidden=true"); pg.select_option('#o-lang','ko'); assert '기권' in pg.inner_text('#acts') or pg.inner_text('h1')=='바둑'; pg.reload(); pg.wait_for_function('document.body.dataset.ready',timeout=60000); assert pg.evaluate('document.documentElement.lang')=='ko'; pg.select_option('#o-lang',L); chk('바꾼 뒤')
print('남은 문제',bad); sys.exit(bad>0)
