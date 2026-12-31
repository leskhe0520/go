"""곁에서 가르치기 시험: 통과 안내, 실수 알림, 기권, 단계 권하기, 내 실수 문제, 오늘의 문제. python3 test/coach.py [그림 폴더]"""
import sys, json, pathlib
sys.path.insert(0,str(pathlib.Path(__file__).parent)); D=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/w/c'); sys.argv=['x']; D.mkdir(exist_ok=True)
from ui import *
O=D
L='ABCDEFGHJ'; q=lambda c:(9-int(c[1:]))*9+L.index(c[0])
# 흑은 D줄, 백은 E줄로 반을 나눈 판. extra로 돌을 더한다
WALL=[[q(f'{a}{i}'),c] for i in range(1,10) for a,c in(('D',1),('E',2))]
def game(m,setup=WALL,level=2,first=1,**k): return dict(v=1,mode='ai',level=level,me=1,rule=0,z=9,hc=0,komi=6.5,set=setup,first=first,m=m,ev=[],**k)
def load(pg,g,**st):
    pg.evaluate("([g,s])=>{localStorage.setItem('baduk.game',JSON.stringify(g));for(const k in s)localStorage.setItem('baduk.'+k,JSON.stringify(s[k]))}",[g,st]); pg.goto('about:blank'); pg.goto(U); pg.wait_for_selector('body[data-ready]')
ls=lambda pg,k: pg.evaluate("k=>JSON.parse(localStorage.getItem('baduk.'+k))",k)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,t,nm in((390,844,True,'phone'),(844,390,True,'land'),(820,1180,True,'tab'),(1440,900,False,'pc')):
        pg=page(b,w,h,t); load(pg,game([[361,1]]))
        # 흑이 통과했으므로 컴퓨터가 통과하면 바로 계가
        pg.wait_for_selector('#scoreOk',timeout=30000); pg.wait_for_timeout(200); 
        load(pg,game([[q('B5'),1]])); pg.wait_for_selector('#ask b',timeout=30000); pg.wait_for_function("!/살펴보고/.test(document.querySelector('#ask p').textContent)",timeout=30000); pg.screenshot(path=O/f'pass_{nm}.png'); print(nm,pg.inner_text('#ask').replace('\n',' / '),'|',pg.inner_text('#pass'))
        assert pg.inner_text('#pass')=='집 세기'; pg.locator('#ask button').first.click(); pg.wait_for_selector('#scoreOk',timeout=30000); pg.click('#scoreOk'); pg.wait_for_selector('#end:not([hidden])'); print(pg.inner_text('#end').replace('\n',' / ')); pg.screenshot(path=O/f'end_{nm}.png')
        # 큰 실수: 흑 여덟 점이 단수인데 딴 곳에 둔다
        S=[[q(c),1] for c in 'C3 C4 C5 D3 D4 D5 E3 E4 G7 G4 G3 G6 F7 E7 D7 C7'.split()]+[[q(c),2] for c in 'B3 B4 B5 C2 D2 E2 C6 D6 F3 F4'.split()]
        load(pg,game([],S)); pg.wait_for_timeout(2500); (pg.touchscreen.tap if t else pg.mouse.click)(*at(pg,'J1')); 
        if t: pg.wait_for_timeout(300); pg.touchscreen.tap(*at(pg,'J1'))
        pg.wait_for_selector('#ask b',timeout=30000); print(pg.inner_text('#ask').replace('\n',' / ')); pg.screenshot(path=O/f'slip_{nm}.png'); pg.locator('#ask button').first.click(); pg.wait_for_timeout(300); assert n(pg)==0 and '어디가' in pg.inner_text('#say')
        pg.close()
    pg=page(b,1280,860); S2=S
    # 그대로 두기
    load(pg,game([],S2)); pg.wait_for_timeout(2500); tap(pg,'J1'); pg.wait_for_selector('#ask b',timeout=30000); pg.locator('#ask button').nth(1).click(); pg.wait_for_function("document.querySelectorAll('#log button').length==2"); print('그대로 두기 ok')
    # 기권 → 복기 → 실수 고치기
    mine(pg); pg.click('#resign'); pg.click('#resign'); pg.wait_for_selector('#end:not([hidden])'); pg.click('#endClose'); 
    load(pg,game([[q('J1'),1],[q('E5'),2],[q('J2'),1],[q('F5'),2],[q('J3'),1]],S2,resign=1)); pg.wait_for_timeout(500); pg.click('#review'); pg.wait_for_selector('#fixBad:not([hidden])',timeout=60000); print(pg.inner_text('#whyText'),pg.inner_text('#fixBad'),len(ls(pg,'mis'))); pg.screenshot(path=O/'why.png'); m=ls(pg,'mis'); assert m
    pg.click('#fixBad'); pg.wait_for_timeout(300); pg.screenshot(path=O/'fix.png'); print(pg.inner_text('#ltext')); tap(pg,'A9'); pg.wait_for_selector('[data-a=retry]',timeout=20000); print(pg.inner_text('#lmsg')); pg.click('[data-a=retry]')
    cur=[x for x in m if f"{x['n']}수째" in pg.inner_text('#ltext')][0]; c=cur['a']; tap(pg,f"{L[c%9]}{9-c//9}"); pg.wait_for_timeout(500); print(pg.inner_text('#lmsg')); assert '정답' in pg.inner_text('#lmsg'); pg.click('#lexit'); pg.wait_for_timeout(300); assert pg.locator('#review').is_visible() and pg.locator('#fixBad').is_visible(); print('판으로 ok')
    pg.click('#learn'); pg.wait_for_timeout(200); pg.screenshot(path=O/'course.png'); print(pg.inner_text('#today')); pg.click('#misGo'); assert '내가 둔 판' in pg.inner_text('#ltext')
    if len(m)>0:
        c=m[0]['a']; tap(pg,f"{L[c%9]}{9-c//9}"); pg.wait_for_timeout(400); assert '정답' in pg.inner_text('#lmsg'); assert len(ls(pg,'mis'))==len(m)-1; print('맞히면 빠짐 ok')
    pg.click('#lexit')
    # 오늘의 문제
    pg.click('#dayGo'); 
    for i in range(5): pg.click('[data-a=answer]') if pg.locator('[data-a=answer]').count() else pg.locator('#lbtn button').first.click(); pg.wait_for_timeout(150); d=ls(pg,'day'); i<9; [pg.locator(f'[data-a=c{k}]').click() for k in range(4) if pg.locator(f'[data-a=c{k}]').count()]; pg.wait_for_timeout(100); pg.click('[data-a=next]')
    print(ls(pg,'day')['ok'],pg.inner_text('#ltext')); assert len(ls(pg,'day')['ok'])==5 and '1일째' in pg.inner_text('#ltext'); pg.click('[data-a=home]'); print(pg.inner_text('#today'))
    pg.evaluate("()=>{const d=JSON.parse(localStorage.getItem('baduk.day'));const x=new Date;x.setDate(x.getDate()-1);d.d=d.end=`${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`;localStorage.setItem('baduk.day',JSON.stringify(d))}"); pg.click('#cclose'); pg.click('#learn'); s=pg.inner_text('#today'); print(s); assert '1일째' in s and '마침' not in s and ls(pg,'day')['ok']==[]
    # 단계 권하기: 두 번째 이김
    W=[[q(f'{a}{i}'),c] for i in range(1,10) for a,c in(('E',1),('F',2))]; load(pg,game([[q('B5'),1]],W,level=2),run={'2':1}); pg.wait_for_selector('#ask b',timeout=30000); pg.locator('#ask button').first.click(); pg.wait_for_selector('#scoreOk',timeout=30000); pg.click('#scoreOk'); pg.wait_for_selector('#endLv:not([hidden])'); print(pg.inner_text('#end').replace('\n',' / ')); pg.screenshot(path=O/'level.png'); pg.click('#endLv'); pg.wait_for_timeout(300); assert '3단계' in pg.inner_text('#top')
    # 컴퓨터 기권(4단계 이상)
    B='C3 G3 C7 G7 E5 E3 E7 C5 G5 D4 F4 D6 F6 B2 H8 B8 H2'.split(); load(pg,game([x for c in B for x in([q(c),1],[361,2])][:-1],[],level=6)); pg.wait_for_selector('#end:not([hidden])',timeout=20000); print(pg.inner_text('#end').replace('\n',' / ')); assert '컴퓨터가 이길 수 없다고' in pg.inner_text('#end')
    print('오류',errs); assert not errs
