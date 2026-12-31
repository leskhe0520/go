"""기기 모양별로 배치를 찍고 넘침을 확인한다. python3 test/shapes.py <그림 폴더>"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).parent)); from ui import *
SH={'phone-p':(390,844,1),'phone-s':(360,640,1),'phone-l':(844,390,1),'phone-l2':(667,375,1),'tab-p':(820,1180,1),'tab-l':(1180,820,1),'pc':(1440,900,0),'pc-s':(1100,700,0)}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for k,(w,h,t) in SH.items():
        pg=page(b,w,h,bool(t)); new(pg,mode='duo',size='19')
        for c in 'Q16 D4 Q4 D16 R14 O17 S16'.split():
            tap(pg,c,19); 
            if t: tap(pg,c,19)
        pg.wait_for_timeout(1500); assert n(pg)==7,(k,n(pg)); 
        chk=lambda: pg.evaluate('''()=>{const b=document.getElementById('board').getBoundingClientRect();return [document.documentElement.scrollWidth-innerWidth,Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.bottom),innerHeight]}''')
        r=chk(); print(k,'대국',r); assert r[0]<=0 and r[1]>=0 and r[4]<=h+2,k; pg.screenshot(path=O/f'{k}.png')
        pg.click('#learn'); pg.wait_for_timeout(200); pg.screenshot(path=O/f'{k}-course.png'); assert chk()[0]<=0; pg.eval_on_selector_all('#course details','e=>e.forEach(x=>x.open=true)'); pg.click('[data-l=net]'); 
        for _ in range(2): pg.click('[data-a=next]')
        pg.wait_for_timeout(300); r=chk(); print(k,'강의',r); assert r[0]<=0 and r[4]<=h+2,k; pg.screenshot(path=O/f'{k}-learn.png'); pg.close()
    print('오류',errs)
