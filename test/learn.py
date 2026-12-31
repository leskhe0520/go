"""강의의 모든 단계와 문제 갈래마다 몇 문제를 실제 화면에서 푼다. python3 test/learn.py [갈래마다 문제 수]"""
import sys, json, re, pathlib; K=int(sys.argv[1]) if len(sys.argv)>1 else 4; FLAG=sys.argv[2:]; sys.argv=[sys.argv[0]]; sys.path.insert(0,str(pathlib.Path(__file__).parent)); from ui import *
C=json.loads((pathlib.Path(__file__).parent.parent/'course/course.json').read_text()); L='ABCDEFGHJKLMNOPQRST'; co=lambda i,z: L[i%z]+str(z-i//z); bad=[]
def solve(pg,z,tag):
    for _ in range(24):
        if pg.locator('#lmsg.ok').count(): return True
        pg.wait_for_function("document.querySelector('#lmsg.ok,[data-a=hint],[data-a=retry]')",timeout=30000)
        if pg.locator('#lmsg.ok').count(): return True
        if pg.locator('[data-a=retry]').count(): bad.append((tag,pg.inner_text('#lmsg'))); return False
        for _ in range(2): pg.click('[data-a=hint]'); pg.wait_for_function("!document.querySelector('#lmsg').hidden",timeout=20000); pg.wait_for_timeout(150)
        for _ in range(60):
            m=re.match(r'([A-T]\d+)입니다',pg.inner_text('#lmsg'))
            if m: break
            pg.wait_for_timeout(100)
        if not m: bad.append((tag,'힌트',pg.inner_text('#lmsg'))); return False
        tap(pg,m[1],z); pg.wait_for_timeout(650)
    bad.append((tag,'끝나지 않음')); return False
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=page(b,1280,860); pg.click('#learn'); N=0
    for P in C['parts'] if '문제만' not in FLAG else []:
        for l in P['L']:
            pg.click(f'[data-l={l["id"]}]')
            for i,s in enumerate(l['s']):
                if s.get('set'):
                    for bk,j in s['set']:
                        x=C['P'][bk][j]; t=(l['id'],bk,j)
                        if bk=='count': pg.click(f'[data-a=c{x["o"].index(x["d"])}]')
                        elif bk in('cap','next','end','next19'): tap(pg,co(x['a'][0],x['z']),x['z'])
                        elif N%6==0: solve(pg,x['z'],t)
                        N+=1; pg.click('[data-a=next]')
                    continue
                t=(l['id'],i)
                if s.get('k')=='f': tap(pg,co(s['a'][0],s['z']),s['z'])
                elif s.get('k')=='c': pg.click(f'[data-a=c{s["a"][0]}]')
                elif s.get('k')=='s': solve(pg,s['z'],t)
                if s.get('k') and not pg.locator('#lmsg.ok').count(): bad.append((t,pg.inner_text('#lesson')[:200]))
                if s.get('p') and not s.get('k'):
                    for _ in s['p']: pg.click('[data-a=adv]')
                N+=1; pg.click('[data-a=next]')
            if not pg.locator('[data-a=home]').count(): bad.append((l['id'],'안 끝남'))
            pg.click('#lexit')
    print('강의 단계',N,'잘못',bad)
    pg.evaluate("localStorage.removeItem('baduk.learn')"); pg.reload(); pg.wait_for_selector('body[data-ready]'); pg.click('#learn')
    for bk in pg.eval_on_selector_all('#books button','e=>e.map(x=>x.dataset.b)'):
        pg.click(f'[data-b={bk}]'); a=C['P'][bk]; st=max(1,len(a)//K)
        for i,x in enumerate(a):
            if i%st==0:
                if bk=='count': pg.click(f'[data-a=c{x["o"].index(x["d"])}]')
                elif bk in('cap','next','end','next19'): tap(pg,co(x['a'][0],x['z']),x['z'])
                else: solve(pg,x['z'],(bk,i))
                if not pg.locator('#lmsg.ok').count(): bad.append((bk,i,pg.inner_text('#lesson')[:200]))
            pg.click('[data-a=next]')
        pg.click('#lexit'); print(bk,len(a),'잘못',len(bad),bad[-2:],flush=True)
    for i in range(len(C['J'])):
        pg.click(f'[data-o="{i}"]')
        while pg.locator('[data-a=adv]').count(): pg.click('[data-a=adv]')
        pg.screenshot(path=O/'jo.png') if i==0 else None; pg.click('[data-a=next]'); pg.click('#lexit')
    print('정석',len(C['J']),pg.inner_text('#cstat'),'오류',errs,'잘못',bad); assert not errs and not bad
