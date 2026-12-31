"""주소로 둘이 두기: 만들기, 들어오기, 두기, 새로 고침, 무르기, 계가. 먼저 node test/fake_broker.js (npm의 aedes ws 필요)"""
import functools, threading, http.server; from ui import *
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(Q,directory=str(pathlib.Path(__file__).parent.parent/'docs'))); threading.Thread(target=srv.serve_forever,daemon=True).start(); H='http://127.0.0.1:8124/'
def open_(b,u,w,h):
    c=b.new_context(locale='ko-KR',viewport={'width':w,'height':h}); c.add_init_script("window.__brokers=['ws://127.0.0.1:9001/mqtt'];window.__relays=[];window.__ice=[]"); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(u); g.wait_for_selector('body[data-ready]',timeout=30000); return g
S=lambda g:g.inner_text('#say'); W=lambda g,t:g.wait_for_function("t=>document.getElementById('say').textContent.includes(t)",arg=t,timeout=20000)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); a=open_(b,H,1200,800); mine(a); new(a,mode='net',size='9',side='1'); u=a.inner_text('#addr'); a.screenshot(path=O/'invite.png'); print(u); W(a,'상대를 기다')
    c=open_(b,u,390,844); W(c,'앉았'); W(a,'내 차례'); print('들어오기 ok'); assert not a.locator('#dinv').is_visible()
    tap(a,'E5'); W(c,'내 차례'); tap(c,'E6'); W(a,'내 차례'); tap(a,'D6'); W(c,'내 차례'); tap(a,'A1'); assert n(a)==3; print('두기 ok')
    c.reload(); c.wait_for_selector('body[data-ready]'); W(c,'내 차례'); assert n(c)==3; print('새로 고침 ok')
    a.click('#undo'); c.wait_for_selector('#yes',state='visible',timeout=15000); print(S(c)); c.click('#yes'); a.wait_for_function("document.querySelectorAll('#log button').length==2",timeout=15000); W(a,'내 차례'); print('무르기 ok')
    x=open_(b,u,800,700); W(x,'구경'); tap(x,'A9'); assert n(x)==2; print('구경 ok')
    a.click('#pass'); W(c,'내 차례'); c.click('#pass'); a.wait_for_selector('#scoreOk',state='visible',timeout=20000); a.wait_for_timeout(500); a.click('#scoreOk'); W(c,'상대는 확인'); c.screenshot(path=O/'net.png'); c.click('#scoreOk'); W(a,'집'); a.wait_for_selector('#end',state='visible',timeout=9000); print(a.inner_text('#end h2'),c.inner_text('#end h2')); print('오류',errs); assert not errs
