"""화면 시험: 실제 브라우저로 대국, 계가, 복기, 강의, 기보함을 돌리고 화면 모양별로 찍는다. python3 test/ui.py [그림 폴더]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
U='file://'+str(pathlib.Path(__file__).parent.parent/'build/index.html'); O=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/w/s'); O.mkdir(exist_ok=True); errs=[]
def at(pg,c,z=9):
    b=pg.locator('#board').bounding_box(); x='ABCDEFGHJKLMNOPQRST'.index(c[0]); y=z-int(c[1:]); m=84 if z<13 else 60; w=(1000-2*m)/(z-1); return b['x']+(m+w*x)/1000*b['width'], b['y']+(m+w*y)/1034*b['height']
def tap(pg,c,z=9): pg.mouse.click(*at(pg,c,z)); pg.wait_for_timeout(60)
n=lambda pg: pg.locator('#log button').count()
def mine(pg,t=30000): pg.wait_for_function("/내 차례|졌습|이겼|통과했/.test(document.getElementById('say').textContent)&&!/생각/.test(document.getElementById('say').textContent)",timeout=t)
def new(pg,**k):
    pg.click('#new')
    for a,v in k.items():
        if a in('level','hc'): pg.eval_on_selector('#'+a,'(e,v)=>{e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}))}',v)
        else: pg.locator(f'input[name={a}][value="{v}"]').check(force=True)
    pg.wait_for_timeout(80); pg.screenshot(path=O/'dlg.png'); pg.click('#start')
def page(b,w,h,touch=False):
    c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1); pg=c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None); pg.goto(U); pg.wait_for_selector('body[data-ready]',timeout=30000); return pg
if __name__=='__main__':
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=page(b,1440,900); mine(pg)
    tap(pg,'E5'); pg.wait_for_function("document.querySelectorAll('#log button').length==2",timeout=20000); mine(pg); pg.click('#undo'); assert n(pg)==0; print('무르기 ok')
    new(pg,mode='duo',size='9')
    for c in 'D5 E5 E4 D4 F5 A1 E6'.split(): tap(pg,c)
    assert '따낸 돌 1' in pg.inner_text('#bot'), pg.inner_text('#bot'); tap(pg,'E5'); assert n(pg)==7 and '활로가 없' in pg.inner_text('#say'); print('따내기 ok')
    # 반으로 가른 판을 끝까지: 통과 두 번, 죽은 돌, 계가
    new(pg,mode='duo',size='9')
    for i in range(9): tap(pg,f'D{i+1}'); tap(pg,f'E{i+1}')
    pg.click('#pass'); pg.click('#pass'); pg.wait_for_selector('#scoreOk',timeout=20000); s=pg.inner_text('#say'); print(s); assert '흑 27집' in s and '백 42.5집' in s; pg.screenshot(path=O/'score.png'); pg.click('#scoreOk'); pg.wait_for_timeout(600); print(pg.inner_text('#end')); pg.screenshot(path=O/'end.png')
    pg.click('#endReview'); pg.wait_for_function("/다시 분석/.test(document.getElementById('review').textContent)",timeout=90000); pg.wait_for_timeout(2500); print(pg.inner_text('#whyText')); pg.screenshot(path=O/'review.png')
    if pg.locator('#seeGood').is_visible(): pg.click('#seeGood'); pg.wait_for_timeout(3000); pg.screenshot(path=O/'line.png'); pg.click('#lineBack')
    # 기보함
    pg.click('#open'); pg.click('#keepCur'); assert '1판' in pg.inner_text('#libn')
    with pg.expect_download() as d: pg.click('#saveCur')
    t=pathlib.Path(d.value.path()).read_text(); print(t[:160]); pg.locator('#lib summary').click(); pg.fill('#paste','(;GM[1]SZ[19]KM[6.5]PB[가]PW[나]RE[B+R];B[pd];W[dp];B[pq];W[dd](;B[qk])(;B[aa]))'); pg.click('#pasteGo'); pg.wait_for_timeout(500); assert n(pg)==5; pg.click('[data-n=last]')
    pg.locator('#o-tips').check(); pg.locator('#o-area').check(); pg.wait_for_selector('#tips div',timeout=20000); pg.wait_for_timeout(5000); print(pg.inner_text('#tips')); pg.screenshot(path=O/'tips.png'); pg.locator('#o-tips').uncheck(); pg.locator('#o-area').uncheck()
    print('오류',errs); assert not errs
