"""손가락으로 두기: 두 번 눌러 두기와 컴퓨터 응수"""
from ui import *
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=page(b,390,844,True); mine(pg); tt=lambda c:(pg.touchscreen.tap(*at(pg,c)),pg.wait_for_timeout(150))
    tt('E5'); assert n(pg)==0 and '한 번 더' in pg.inner_text('#say'); tt('D5'); assert n(pg)==0; tt('D5'); pg.wait_for_function("document.querySelectorAll('#log button').length==2",timeout=20000); mine(pg); pg.screenshot(path=O/'touch.png')
    pg.set_viewport_size({'width':844,'height':390}); pg.wait_for_timeout(300); r=pg.evaluate("[document.documentElement.scrollWidth-innerWidth,document.getElementById('board').getBoundingClientRect().bottom]"); assert r[0]<=0 and r[1]<=392 and n(pg)==2; print('손가락, 돌리기 ok',errs); assert not errs
